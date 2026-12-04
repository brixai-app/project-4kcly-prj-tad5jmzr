import { createClient, type Client } from '@libsql/client';

export const db: Client = createClient({ url: 'file:local.db' });
export default db;

const products = [
  {
    slug: 'sunlit-tailored-shirt',
    name: 'Sunlit Tailored Shirt',
    description: 'A crisp, softly structured shirt with a fluid drape and editorial finish.',
    price: 2499,
    compareAtPrice: 3499,
    currency: 'INR',
    category: 'Shirts',
    collection: 'Core Edit',
    color: 'Ivory',
    sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']),
    images: JSON.stringify([
      { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85', alt: 'Model wearing a tailored shirt', order: 1 },
      { url: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80', alt: 'Editorial fashion detail', order: 2 },
    ]),
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
    ]),
    featured: 1,
    inStock: 1,
    stock: 18,
    rating: 4.8,
    reviewCount: 42,
    inventory: JSON.stringify({ sku: 'NDDN-SHIRT-001', variants: { Ivory: 18 } }),
  },
  {
    slug: 'aqua-pleat-trouser',
    name: 'Aqua Pleat Trouser',
    description: 'Relaxed tailoring with a sharp crease and a clean, elongated silhouette.',
    price: 3299,
    compareAtPrice: 4299,
    currency: 'INR',
    category: 'Trousers',
    collection: 'Studio Line',
    color: 'Stone',
    sizes: JSON.stringify(['S', 'M', 'L', 'XL']),
    images: JSON.stringify([
      { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85', alt: 'Tailored trousers in motion', order: 1 },
      { url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85', alt: 'Fashion editorial portrait', order: 2 },
    ]),
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85',
    ]),
    featured: 1,
    inStock: 1,
    stock: 12,
    rating: 4.7,
    reviewCount: 31,
    inventory: JSON.stringify({ sku: 'NDDN-TRS-002', variants: { Stone: 12 } }),
  },
  {
    slug: 'coral-arc-jacket',
    name: 'Coral Arc Jacket',
    description: 'A cropped layer with sculpted seams and a tactile, premium hand feel.',
    price: 4999,
    compareAtPrice: 6499,
    currency: 'INR',
    category: 'Outerwear',
    collection: 'Drop 01',
    color: 'Coral',
    sizes: JSON.stringify(['XS', 'S', 'M', 'L']),
    images: JSON.stringify([
      { url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80', alt: 'Coral jacket editorial shot', order: 1 },
      { url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80', alt: 'Fashion outerwear detail', order: 2 },
    ]),
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    ]),
    featured: 1,
    inStock: 1,
    stock: 9,
    rating: 4.9,
    reviewCount: 18,
    inventory: JSON.stringify({ sku: 'NDDN-JKT-003', variants: { Coral: 9 } }),
  },
  {
    slug: 'yellow-loom-knit',
    name: 'Yellow Loom Knit',
    description: 'Lightweight knitwear with a soft texture and a bright seasonal tone.',
    price: 2199,
    compareAtPrice: 2899,
    currency: 'INR',
    category: 'Knitwear',
    collection: 'Seasonal',
    color: 'Sun',
    sizes: JSON.stringify(['S', 'M', 'L']),
    images: JSON.stringify([
      { url: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80', alt: 'Yellow knitwear on model', order: 1 },
      { url: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80', alt: 'Textured knit close-up', order: 2 },
    ]),
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80',
    ]),
    featured: 0,
    inStock: 1,
    stock: 22,
    rating: 4.6,
    reviewCount: 27,
    inventory: JSON.stringify({ sku: 'NDDN-KNT-004', variants: { Sun: 22 } }),
  },
  {
    slug: 'aqua-canvas-bag',
    name: 'Aqua Canvas Bag',
    description: 'A compact carryall with durable canvas, clean hardware, and a modern profile.',
    price: 1799,
    compareAtPrice: 2299,
    currency: 'INR',
    category: 'Accessories',
    collection: 'Utility',
    color: 'Aqua',
    sizes: JSON.stringify(['One Size']),
    images: JSON.stringify([
      { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', alt: 'Canvas bag accessory shot', order: 1 },
      { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85', alt: 'Lifestyle fashion accessory context', order: 2 },
    ]),
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85',
    ]),
    featured: 0,
    inStock: 1,
    stock: 30,
    rating: 4.5,
    reviewCount: 14,
    inventory: JSON.stringify({ sku: 'NDDN-BAG-005', variants: { Aqua: 30 } }),
  },
  {
    slug: 'charcoal-pleated-dress',
    name: 'Charcoal Pleated Dress',
    description: 'An elegant pleated silhouette with movement, depth, and a refined finish.',
    price: 4599,
    compareAtPrice: 5999,
    currency: 'INR',
    category: 'Dresses',
    collection: 'Evening',
    color: 'Charcoal',
    sizes: JSON.stringify(['XS', 'S', 'M', 'L']),
    images: JSON.stringify([
      { url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85', alt: 'Pleated dress editorial image', order: 1 },
      { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85', alt: 'Runway-inspired fashion image', order: 2 },
    ]),
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85',
    ]),
    featured: 1,
    inStock: 1,
    stock: 7,
    rating: 4.9,
    reviewCount: 36,
    inventory: JSON.stringify({ sku: 'NDDN-DRS-006', variants: { Charcoal: 7 } }),
  },
];

export async function initializeDatabase() {
  await db.execute(`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, description TEXT, price INTEGER NOT NULL,
    compareAtPrice INTEGER, currency TEXT DEFAULT 'INR', category TEXT, collection TEXT, color TEXT,
    sizes TEXT, images TEXT NOT NULL, gallery TEXT, featured INTEGER DEFAULT 0, inStock INTEGER DEFAULT 1,
    stock INTEGER DEFAULT 0, rating REAL DEFAULT 0, reviewCount INTEGER DEFAULT 0, inventory TEXT,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  await db.execute(`CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, productId TEXT NOT NULL, userId TEXT, userName TEXT, rating INTEGER NOT NULL, title TEXT, body TEXT, createdAt TEXT DEFAULT CURRENT_TIMESTAMP)`);
  await db.execute(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, userId TEXT, email TEXT, items TEXT NOT NULL, subtotal REAL NOT NULL, shipping REAL NOT NULL, tax REAL NOT NULL, total REAL NOT NULL, status TEXT DEFAULT 'pending', createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP)`);
  await db.execute(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, image TEXT, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP)`);
  await db.execute(`CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, userId TEXT NOT NULL, expiresAt INTEGER NOT NULL, token TEXT UNIQUE NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP)`);
  await db.execute(`CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, userId TEXT NOT NULL, provider TEXT NOT NULL, providerAccountId TEXT NOT NULL, accessToken TEXT, refreshToken TEXT, idToken TEXT, expiresAt INTEGER, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP)`);
  await db.execute(`CREATE TABLE IF NOT EXISTS verification (id TEXT PRIMARY KEY, identifier TEXT NOT NULL, value TEXT NOT NULL, expiresAt INTEGER NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP)`);
  const existing = await db.execute(`SELECT COUNT(*) as count FROM products`);
  if ((existing.rows?.[0]?.count ?? 0) === 0) {
    for (const p of products) {
      await db.execute({
        sql: `INSERT INTO products (id, slug, name, description, price, compareAtPrice, currency, category, collection, color, sizes, images, gallery, featured, inStock, stock, rating, reviewCount, inventory) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [crypto.randomUUID(), p.slug, p.name, p.description, p.price, p.compareAtPrice, p.currency, p.category, p.collection, p.color, p.sizes, p.images, p.gallery, p.featured, p.inStock, p.stock, p.rating, p.reviewCount, p.inventory],
      });
    }
  }
}

export async function inspectTables() {
  const res = await db.execute(`SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`);
  return res.rows ?? [];
}

export async function getTableData(tableName = 'products') {
  const safe = ['products', 'reviews', 'orders', 'users', 'sessions', 'accounts', 'verification'].includes(tableName) ? tableName : 'products';
  const res = await db.execute(`SELECT * FROM ${safe} ORDER BY createdAt DESC`);
  return res.rows ?? [];
}