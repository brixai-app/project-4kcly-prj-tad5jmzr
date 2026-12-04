import { Hono } from 'hono';
import { cors } from 'hono/cors';
import auth from './auth';
import db, { getTableData, initializeDatabase, inspectTables } from './db';

type Env = { Bindings?: Record<string, unknown>; Variables?: Record<string, unknown> };

const index = new Hono<Env>();

index.use('/api/*', cors({ origin: '*', allowHeaders: ['Content-Type', 'Authorization'], allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] }));

const json = <T,>(data: T, success = true, message?: string, status = 200) => ((__d: any, __s?: any, __h?: any) => new Response(JSON.stringify(__d), typeof __s === 'object' && __s !== null ? { ...__s, headers: { 'Content-Type': 'application/json', ...(__s.headers || {}) } } : { status: typeof __s === 'number' ? __s : 200, headers: { 'Content-Type': 'application/json', ...(__h || {}) } }))({ success, message, data }, status);

const parseBody = async (c: Parameters<typeof index.post>[1] extends (arg: infer A) => any ? A : never) => {
  try {
    return await c.req.json();
  } catch {
    return null;
  }
};

const getAuthUser = async (c: any) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    return session?.user ?? null;
  } catch {
    return null;
  }
};

const normalizeProduct = (row: any) => ({
  ...row,
  featured: Boolean(row?.featured ?? false),
  inStock: Boolean(row?.inStock ?? row?.stock > 0),
  images: Array.isArray(row?.images) ? row.images : row?.images ? JSON.parse(row.images) : [],
  sizes: Array.isArray(row?.sizes) ? row.sizes : row?.sizes ? JSON.parse(row.sizes) : [],
  colors: Array.isArray(row?.colors) ? row.colors : row?.colors ? JSON.parse(row.colors) : [],
  tags: Array.isArray(row?.tags) ? row.tags : row?.tags ? JSON.parse(row.tags) : [],
});

const validateOrderPayload = (body: any) => {
  const items = Array.isArray(body?.items) ? body.items : [];
  const shippingAddress = body?.shippingAddress ?? null;
  if (!items.length) return 'Order items are required';
  if (!shippingAddress?.line1 || !shippingAddress?.city || !shippingAddress?.country) return 'Shipping address is incomplete';
  for (const item of items) {
    if (!item?.productId || !item?.name || typeof item?.price !== 'number' || typeof item?.quantity !== 'number') return 'Invalid order item';
  }
  return null;
};

index.get('/api/health', (c) => json({ ok: true, timestamp: new Date().toISOString() }));

index.get('/api/products', async (c) => {
  const q = String(c.req.query('q') ?? '').trim().toLowerCase();
  const category = String(c.req.query('category') ?? '').trim().toLowerCase();
  const featuredOnly = String(c.req.query('featuredOnly') ?? '') === 'true';
  const inStockOnly = String(c.req.query('inStockOnly') ?? '') === 'true';
  const rows = await db.execute('select * from products order by datetime(coalesce(updatedAt, createdAt, CURRENT_TIMESTAMP)) desc');
  const products = rows.rows.map(normalizeProduct).filter((p: any) => {
    const matchesQuery = !q || [p?.name, p?.description, p?.category, p?.collection, ...(p?.tags ?? [])].join(' ').toLowerCase().includes(q);
    const matchesCategory = !category || String(p?.category ?? '').toLowerCase() === category;
    const matchesFeatured = !featuredOnly || Boolean(p?.featured);
    const matchesStock = !inStockOnly || Boolean(p?.inStock);
    return matchesQuery && matchesCategory && matchesFeatured && matchesStock;
  });
  return json({ products });
});

index.get('/api/products/:slug', async (c) => {
  const slug = c.req.param('slug');
  const productRes = await db.execute({ sql: 'select * from products where slug = ? limit 1', args: [slug] });
  const product = productRes.rows?.[0] ? normalizeProduct(productRes.rows[0]) : null;
  if (!product) return json(null, false, 'Product not found', 404);
  const relatedRes = await db.execute({ sql: 'select * from products where slug != ? and (category = ? or collection = ?) limit 8', args: [slug, product?.category ?? '', product?.collection ?? ''] });
  const relatedProducts = relatedRes.rows.map(normalizeProduct);
  return json({ product, relatedProducts });
});

index.post('/api/orders', async (c) => {
  const body = await parseBody(c);
  const error = validateOrderPayload(body);
  if (error) return json(null, false, error, 400);
  const user = await getAuthUser(c);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const items = body.items ?? [];
  const subtotal = Number(body.subtotal ?? items.reduce((sum: number, item: any) => sum + Number(item.price ?? 0) * Number(item.quantity ?? 0), 0));
  const shipping = Number(body.shipping ?? 0);
  const tax = Number(body.tax ?? 0);
  const discount = Number(body.discount ?? 0);
  const total = Number(body.total ?? subtotal + shipping + tax - discount);
  await db.execute({
    sql: 'insert into orders (id, customerId, items, subtotal, shipping, tax, discount, total, currency, status, paymentStatus, shippingAddress, billingAddress, createdAt, updatedAt) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    args: [
      id,
      user?.id ?? body?.customerId ?? null,
      JSON.stringify(items),
      subtotal,
      shipping,
      tax,
      discount,
      total,
      body?.currency ?? 'INR',
      body?.status ?? 'pending',
      body?.paymentStatus ?? 'unpaid',
      JSON.stringify(body?.shippingAddress ?? null),
      JSON.stringify(body?.billingAddress ?? null),
      now,
      now,
    ],
  });
  return json({ order: { id, customerId: user?.id ?? body?.customerId ?? null, items, subtotal, shipping, tax, discount, total, currency: body?.currency ?? 'INR', status: body?.status ?? 'pending', paymentStatus: body?.paymentStatus ?? 'unpaid', shippingAddress: body?.shippingAddress ?? null, billingAddress: body?.billingAddress ?? null, createdAt: now, updatedAt: now } }, true, 'Order created', 201);
});

index.get('/api/orders', async (c) => {
  const user = await getAuthUser(c);
  if (!user) return json(null, false, 'Unauthorized', 401);
  const rows = await db.execute({ sql: 'select * from orders where customerId = ? order by datetime(coalesce(updatedAt, createdAt, CURRENT_TIMESTAMP)) desc', args: [user.id] });
  const orders = rows.rows.map((row: any) => ({
    ...row,
    items: typeof row?.items === 'string' ? JSON.parse(row.items) : row?.items ?? [],
    shippingAddress: typeof row?.shippingAddress === 'string' ? JSON.parse(row.shippingAddress) : row?.shippingAddress ?? null,
    billingAddress: typeof row?.billingAddress === 'string' ? JSON.parse(row.billingAddress) : row?.billingAddress ?? null,
  }));
  return json({ orders });
});

index.get('/api/admin/tables', async (c) => {
  const user = await getAuthUser(c);
  if (!user) return json(null, false, 'Unauthorized', 401);
  const tables = await inspectTables();
  return json({ tables });
});

index.get('/api/admin/tables/:tableName', async (c) => {
  const user = await getAuthUser(c);
  if (!user) return json(null, false, 'Unauthorized', 401);
  const tableName = c.req.param('tableName');
  const allowed = ['products', 'orders', 'users', 'customers', 'sessions', 'accounts', 'verification'];
  if (!allowed.includes(tableName)) return json(null, false, 'Forbidden table', 403);
  const data = await getTableData(tableName);
  return json({ tableName, data });
});

index.all('/api/auth/*', (c) => typeof auth !== 'undefined' && auth && auth.handler ? auth.handler(c.req.raw) : (typeof auth === 'function' ? auth(c.req.raw) : c.json({ error: 'Auth handler unavailable' }, 500)));

initializeDatabase().catch(() => undefined);

export default index;