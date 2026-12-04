import { createClient, type Client } from '@libsql/client';

type TableInfo = { name: string; count: number; isAuth: boolean };
type TableData = { columns: string[]; rows: Record<string, unknown>[] };

const db: Client = createClient({ url: 'file:local.db' });

const productSeed = [
  {
    id: 'prod_01',
    slug: 'cocoa-arc-linen-coat',
    name: 'Cocoa Arc Linen Coat',
    description: 'A fluid linen coat with sculpted shoulders and a soft drape for layered city dressing.',
    category: 'Outerwear',
    collection: 'Studio Spring',
    gender: 'women',
    price: 12990,
    compareAtPrice: 15990,
    currency: 'INR',
    rating: 4.8,
    reviewCount: 128,
    status: 'active',
    featured: 1,
    inStock: 1,
    stock: 14,
    sizes: 's,m,l,xl',
    colors: 'Cocoa,Stone',
    tags: 'linen,tailored,editorial',
    images: JSON.stringify([{ url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85', alt: 'Cocoa Arc Linen Coat', order: 1 }]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_02',
    slug: 'sun-thread-poplin-shirt',
    name: 'Sun Thread Poplin Shirt',
    description: 'Crisp poplin with a relaxed silhouette and a bright, optimistic finish.',
    category: 'Shirts',
    collection: 'Daily Rituals',
    gender: 'unisex',
    price: 4990,
    compareAtPrice: 6490,
    currency: 'INR',
    rating: 4.7,
    reviewCount: 84,
    status: 'active',
    featured: 1,
    inStock: 1,
    stock: 22,
    sizes: 'xs,s,m,l,xl',
    colors: 'Cream,Yellow',
    tags: 'poplin,shirt,lightweight',
    images: JSON.stringify([{ url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85', alt: 'Sun Thread Poplin Shirt', order: 1 }]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_03',
    slug: 'teal-line-pleated-trouser',
    name: 'Teal Line Pleated Trouser',
    description: 'Sharp pleats and a clean taper designed for movement and polish.',
    category: 'Trousers',
    collection: 'Studio Spring',
    gender: 'men',
    price: 6990,
    compareAtPrice: 8990,
    currency: 'INR',
    rating: 4.6,
    reviewCount: 61,
    status: 'active',
    featured: 0,
    inStock: 1,
    stock: 18,
    sizes: 's,m,l,xl,xxl',
    colors: 'Teal,Charcoal',
    tags: 'tailored,pleated,smart',
    images: JSON.stringify([{ url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85', alt: 'Teal Line Pleated Trouser', order: 1 }]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_04',
    slug: 'coral-bloom-knit-top',
    name: 'Coral Bloom Knit Top',
    description: 'A tactile knit with a soft hand-feel and a vivid coral tone.',
    category: 'Knitwear',
    collection: 'Warm Weather',
    gender: 'women',
    price: 3890,
    compareAtPrice: 4990,
    currency: 'INR',
    rating: 4.9,
    reviewCount: 142,
    status: 'active',
    featured: 1,
    inStock: 1,
    stock: 31,
    sizes: 'xs,s,m,l',
    colors: 'Coral,Milk',
    tags: 'knit,soft,bright',
    images: JSON.stringify([{ url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80', alt: 'Coral Bloom Knit Top', order: 1 }]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_05',
    slug: 'paper-fold-cotton-dress',
    name: 'Paper Fold Cotton Dress',
    description: 'An airy cotton dress with architectural folds and a graceful silhouette.',
    category: 'Dresses',
    collection: 'Daily Rituals',
    gender: 'women',
    price: 8990,
    compareAtPrice: 10990,
    currency: 'INR',
    rating: 4.8,
    reviewCount: 97,
    status: 'active',
    featured: 0,
    inStock: 1,
    stock: 11,
    sizes: 's,m,l',
    colors: 'Cream,Sand',
    tags: 'cotton,dress,flowing',
    images: JSON.stringify([{ url: 'https://picsum.photos/seed/paper-fold-cotton-dress/1200/800', alt: 'Paper Fold Cotton Dress', order: 1 }]),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    collection TEXT,
    gender TEXT,
    price INTEGER NOT NULL,
    compareAtPrice INTEGER,
    currency TEXT DEFAULT 'INR',
    rating REAL,
    reviewCount INTEGER,
    status TEXT DEFAULT 'active',
    featured INTEGER DEFAULT 0,
    inStock INTEGER DEFAULT 1,
    stock INTEGER DEFAULT 0,
    sizes TEXT,
    colors TEXT,
    tags TEXT,
    images TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customerId TEXT,
    items TEXT NOT NULL,
    subtotal REAL NOT NULL,
    shipping REAL DEFAULT 0,
    tax REAL DEFAULT 0,
    discount REAL DEFAULT 0,
    total REAL NOT NULL,
    currency TEXT DEFAULT 'INR',
    status TEXT NOT NULL,
    paymentStatus TEXT,
    shippingAddress TEXT,
    billingAddress TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS user (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    emailVerified INTEGER,
    image TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS session (
    id TEXT PRIMARY KEY,
    expiresAt TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL,
    createdAt TEXT,
    updatedAt TEXT,
    ipAddress TEXT,
    userAgent TEXT,
    userId TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS account (
    id TEXT PRIMARY KEY,
    accountId TEXT NOT NULL,
    providerId TEXT NOT NULL,
    userId TEXT NOT NULL,
    accessToken TEXT,
    refreshToken TEXT,
    idToken TEXT,
    accessTokenExpiresAt TEXT,
    refreshTokenExpiresAt TEXT,
    scope TEXT,
    password TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS verification (
    id TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    value TEXT NOT NULL,
    expiresAt TEXT NOT NULL,
    createdAt TEXT,
    updatedAt TEXT
  )`,
];

const run = async (sql: string, args: unknown[] = []) => {
  await db.execute({ sql, args });
};

export const initializeDatabase = async () => {
  for (const statement of schemaStatements) await run(statement);
  const existing = await db.execute({ sql: 'SELECT COUNT(*) as count FROM products' });
  const count = Number(existing?.rows?.[0]?.count ?? 0);
  if (count === 0) {
    for (const product of productSeed) {
      await run(
        `INSERT INTO products (id, slug, name, description, category, collection, gender, price, compareAtPrice, currency, rating, reviewCount, status, featured, inStock, stock, sizes, colors, tags, images, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.id, product.slug, product.name, product.description, product.category, product.collection, product.gender,
          product.price, product.compareAtPrice, product.currency, product.rating, product.reviewCount, product.status,
          product.featured, product.inStock, product.stock, product.sizes, product.colors, product.tags, product.images,
          product.createdAt, product.updatedAt,
        ],
      );
    }
  }
};

export const inspectTables = async (): Promise<TableInfo[]> => {
  const tables = ['products', 'orders', 'user', 'session', 'account', 'verification'];
  const result: TableInfo[] = [];
  for (const name of tables) {
    const rows = await db.execute({ sql: `SELECT COUNT(*) as count FROM ${name}` });
    result.push({ name, count: Number(rows?.rows?.[0]?.count ?? 0), isAuth: ['user', 'session', 'account', 'verification'].includes(name) });
  }
  return result;
};

export const getTableData = async (tableName: string): Promise<TableData> => {
  const allowlist = new Set(['products', 'orders', 'user', 'session', 'account', 'verification']);
  if (!allowlist.has(tableName)) return { columns: [], rows: [] };
  const info = await db.execute({ sql: `PRAGMA table_info(${tableName})` });
  const columns = (info?.rows ?? []).map((row) => String((row as Record<string, unknown>)?.name ?? ''));
  const data = await db.execute({ sql: `SELECT * FROM ${tableName} ORDER BY rowid DESC LIMIT 100` });
  return { columns, rows: (data?.rows ?? []) as Record<string, unknown>[] };
};

await initializeDatabase();

export { db };
export default db;