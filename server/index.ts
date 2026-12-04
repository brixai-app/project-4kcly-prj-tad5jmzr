import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { auth } from './auth';
import { initializeDatabase, inspectTables, getTableData } from './db';

const app = new Hono();

const isTableName = (name: string) => /^[a-zA-Z0-9_]+$/.test(name ?? '');
const toInt = (value: unknown, fallback: number) => {
  const n = typeof value === 'string' ? Number.parseInt(value, 10) : typeof value === 'number' ? value : NaN;
  return Number.isFinite(n) ? n : fallback;
};
const json = (c: any, data: any, status = 200) => c.json(data, status);

app.use('/api/*', cors({ origin: '*', allowHeaders: ['Content-Type', 'Authorization'], allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] }));

app.use('/api/*', async (c, next) => {
  await initializeDatabase().catch(() => undefined);
  await next();
});

app.all('/api/auth/*', (c) => typeof auth !== 'undefined' && auth && auth.handler ? auth.handler(c.req.raw) : (typeof auth === 'function' ? auth(c.req.raw) : c.json({ error: 'Auth handler unavailable' }, 500)));

app.get('/api/products', async (c) => {
  const q = c.req.query();
  const page = Math.max(1, toInt(q.page, 1));
  const pageSize = Math.min(100, Math.max(1, toInt(q.pageSize, 24)));
  const params: unknown[] = [];
  const where: string[] = [];
  if (q.search) {
    where.push('(name LIKE ? OR description LIKE ? OR category LIKE ? OR collection LIKE ?)');
    const s = `%${q.search}%`;
    params.push(s, s, s, s);
  }
  if (q.category) {
    where.push('category = ?');
    params.push(q.category);
  }
  if (q.collection) {
    where.push('collection = ?');
    params.push(q.collection);
  }
  if (q.size) {
    where.push("EXISTS (SELECT 1 FROM json_each(COALESCE(sizes, '[]')) WHERE value = ?)");
    params.push(q.size);
  }
  if (q.color) {
    where.push('color = ?');
    params.push(q.color);
  }
  if (q.minPrice != null) {
    where.push('price >= ?');
    params.push(Number(q.minPrice));
  }
  if (q.maxPrice != null) {
    where.push('price <= ?');
    params.push(Number(q.maxPrice));
  }
  const sortMap: Record<string, string> = {
    featured: 'featured DESC, createdAt DESC',
    newest: 'createdAt DESC',
    'price-asc': 'price ASC',
    'price-desc': 'price DESC',
    rating: 'rating DESC, reviewCount DESC',
  };
  const orderBy = sortMap[q.sortBy ?? 'featured'] ?? sortMap.featured;
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const countRes = await (globalThis as any).db?.prepare?.(`SELECT COUNT(*) as total FROM products ${whereSql}`)?.bind?.(...params)?.all?.();
  const total = Number(countRes?.rows?.[0]?.total ?? 0);
  const offset = (page - 1) * pageSize;
  const rows = await (globalThis as any).db?.prepare?.(`SELECT * FROM products ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)?.bind?.(...params, pageSize, offset)?.all?.();
  return json(c, { data: rows?.rows ?? [], page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

app.get('/api/products/:slug', async (c) => {
  const slug = c.req.param('slug');
  const row = await (globalThis as any).db?.prepare?.('SELECT * FROM products WHERE slug = ? LIMIT 1')?.bind?.(slug)?.first?.();
  if (!row) return json(c, { success: false, message: 'Product not found', data: null }, 404);
  return json(c, { success: true, data: row });
});

app.get('/api/products/:slug/reviews', async (c) => {
  const slug = c.req.param('slug');
  const product = await (globalThis as any).db?.prepare?.('SELECT id FROM products WHERE slug = ? LIMIT 1')?.bind?.(slug)?.first?.();
  if (!product?.id) return json(c, { success: false, message: 'Product not found', data: [] }, 404);
  const rows = await (globalThis as any).db?.prepare?.('SELECT * FROM reviews WHERE productId = ? ORDER BY createdAt DESC')?.bind?.(product.id)?.all?.();
  return json(c, { success: true, data: rows?.rows ?? [] });
});

app.post('/api/reviews', async (c) => {
  const body = await c.req.json().catch(() => null);
  const productId = body?.productId;
  const rating = Number(body?.rating ?? 0);
  if (!productId || !Number.isFinite(rating) || rating < 1 || rating > 5) return json(c, { success: false, message: 'Invalid review payload', data: null }, 400);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await (globalThis as any).db?.prepare?.('INSERT INTO reviews (id, productId, userId, userName, rating, title, body, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')?.bind?.(id, productId, body?.userId ?? null, body?.userName ?? null, rating, body?.title ?? null, body?.body ?? null, createdAt)?.run?.();
  return json(c, { success: true, data: { id, productId, rating, title: body?.title ?? null, body: body?.body ?? null, createdAt } }, 201);
});

app.post('/api/orders', async (c) => {
  const body = await c.req.json().catch(() => null);
  const items = Array.isArray(body?.items) ? body.items : [];
  const shippingAddress = body?.shippingAddress;
  if (!items.length || !shippingAddress?.fullName || !shippingAddress?.email || !shippingAddress?.addressLine1) return json(c, { success: false, message: 'Invalid order payload', data: null }, 400);
  const orderId = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const subtotal = items.reduce((sum: number, item: any) => sum + Number(item?.price ?? 0) * Number(item?.quantity ?? 0), 0);
  const shipping = subtotal > 5000 ? 0 : 199;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;
  await (globalThis as any).db?.prepare?.('INSERT INTO orders (id, userId, email, items, subtotal, shipping, tax, total, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')?.bind?.(orderId, body?.userId ?? null, shippingAddress.email, JSON.stringify(items), subtotal, shipping, tax, total, 'pending', createdAt, createdAt)?.run?.();
  return json(c, { success: true, data: { id: orderId, subtotal, shipping, tax, total, status: 'pending', createdAt } }, 201);
});

app.get('/api/orders/:id', async (c) => {
  const id = c.req.param('id');
  const row = await (globalThis as any).db?.prepare?.('SELECT * FROM orders WHERE id = ? LIMIT 1')?.bind?.(id)?.first?.();
  if (!row) return json(c, { success: false, message: 'Order not found', data: null }, 404);
  return json(c, { success: true, data: row });
});

app.get('/api/_admin/db/tables', async (c) => json(c, { success: true, data: await inspectTables() }));
app.get('/api/_admin/db/table/:name', async (c) => {
  const name = c.req.param('name');
  if (!isTableName(name)) return json(c, { success: false, message: 'Invalid table name', data: null }, 400);
  return json(c, { success: true, data: await getTableData(name) });
});
app.get('/api/_admin/db/table/:name/rows', async (c) => {
  const name = c.req.param('name');
  if (!isTableName(name)) return json(c, { success: false, message: 'Invalid table name', data: null }, 400);
  const page = Math.max(1, toInt(c.req.query('page'), 1));
  const pageSize = Math.min(100, Math.max(1, toInt(c.req.query('pageSize'), 50)));
  const offset = (page - 1) * pageSize;
  const totalRes = await (globalThis as any).db?.prepare?.(`SELECT COUNT(*) as total FROM ${name}`)?.first?.();
  const rows = await (globalThis as any).db?.prepare?.(`SELECT * FROM ${name} LIMIT ? OFFSET ?`)?.bind?.(pageSize, offset)?.all?.();
  const total = Number(totalRes?.total ?? 0);
  return json(c, { success: true, data: rows?.rows ?? [], page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
});

export default app;