import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Filter, Search, Sliders, Sparkles } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import ProductDetailModal from '@/components/ProductDetailModal';
import type { FilterState, Product, SortOption } from '@/types';

type Props = { className?: string };

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const normalizeProduct = (item: any): Product => ({
  id: String(item?.id ?? crypto.randomUUID()),
  slug: String(item?.slug ?? item?.name ?? 'product').toLowerCase().replace(/\s+/g, '-'),
  name: String(item?.name ?? item?.title ?? 'Untitled Product'),
  description: item?.description ?? '',
  category: item?.category ?? '',
  collection: item?.collection ?? '',
  gender: item?.gender,
  price: Number(item?.price ?? 0),
  compareAtPrice: item?.compareAtPrice != null ? Number(item?.compareAtPrice) : undefined,
  currency: item?.currency ?? 'INR',
  rating: item?.rating != null ? Number(item?.rating) : undefined,
  reviewCount: item?.reviewCount != null ? Number(item?.reviewCount) : undefined,
  status: item?.status ?? 'active',
  featured: Boolean(item?.featured),
  inStock: item?.inStock ?? Number(item?.stock ?? 0) > 0,
  stock: Number(item?.stock ?? 0),
  sizes: Array.isArray(item?.sizes) ? item.sizes : [],
  colors: Array.isArray(item?.colors) ? item.colors : [],
  tags: Array.isArray(item?.tags) ? item.tags : [],
  images: Array.isArray(item?.images)
    ? item.images.map((img: any, index: number) => ({
        id: String(img?.id ?? `${item?.id ?? index}-${index}`),
        url: String(img?.url ?? ''),
        alt: String(img?.alt ?? item?.name ?? 'Product image'),
        order: Number(img?.order ?? index),
      })).filter((img: any) => img.url)
    : [],
  variants: Array.isArray(item?.variants)
    ? item.variants.map((variant: any, index: number) => ({
        id: String(variant?.id ?? `${item?.id ?? index}-variant-${index}`),
        label: String(variant?.label ?? 'Default'),
        size: variant?.size,
        color: variant?.color,
        sku: variant?.sku,
        price: variant?.price != null ? Number(variant.price) : undefined,
        stock: variant?.stock != null ? Number(variant.stock) : undefined,
        isDefault: Boolean(variant?.isDefault),
      }))
    : [],
  createdAt: item?.createdAt,
  updatedAt: item?.updatedAt,
});

export function ShopPage({ className = '' }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(12);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/products');
        const json = await res.json();
        const raw = Array.isArray(json?.data) ? json.data : Array.isArray(json?.products) ? json.products : Array.isArray(json) ? json : [];
        if (active) setProducts(raw.map(normalizeProduct));
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      const value = String(p.category ?? '').trim();
      if (value) set.add(value);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesQuery =
        !q ||
        [p.name, p.description, p.category, p.collection, ...(p.tags ?? [])].some((v) => String(v ?? '').toLowerCase().includes(q));
      const matchesCategory = !category || category === 'All' || String(p.category ?? '').toLowerCase() === category.toLowerCase();
      return matchesQuery && matchesCategory;
    });
    list.sort((a, b) => {
      if (sort === 'price-asc') return (a.price ?? 0) - (b.price ?? 0);
      if (sort === 'price-desc') return (b.price ?? 0) - (a.price ?? 0);
      if (sort === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sort === 'newest') return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
    return list;
  }, [products, query, category, sort]);

  const visibleProducts = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  useEffect(() => {
    setVisibleCount(12);
  }, [query, category, sort]);

  const handleQuickAdd = (product: Product) => setSelectedProduct(product);
  const handlePreview = (product: Product) => setSelectedProduct(product);

  const filterState: FilterState = {
    query,
    categories: category ? [category] : [],
    collections: [],
    sizes: [],
    colors: [],
    sort,
    onlyInStock: false,
    featuredOnly: false,
  };

  return (
    <div className={`bg-[#FFF8F0] text-[#4A2F25] ${className}`}>
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-[24px] border border-[#E8D8CA] bg-white p-4 shadow-[0_18px_60px_rgba(74,47,37,0.06)] sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#806A5D]">
                <Sparkles className="h-4 w-4 text-[#FF6F61]" />
                NDDN Store
              </p>
              <h1 className="mt-2 text-3xl font-light tracking-tight sm:text-4xl">Shop the latest drop</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#806A5D]">
                Curated silhouettes, tactile essentials, and editorial pieces with a warm, modern finish.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex min-w-0 items-center gap-2 rounded-md border border-[#E8D8CA] bg-[#FFF8F0] px-3 py-2">
                <Search className="h-4 w-4 shrink-0 text-[#806A5D]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products"
                  className="min-w-0 w-full bg-transparent text-sm outline-none placeholder:text-[#806A5D]"
                />
              </label>
              <div className="flex items-center gap-2 rounded-md border border-[#E8D8CA] bg-[#FFF8F0] px-3 py-2">
                <Sliders className="h-4 w-4 shrink-0 text-[#806A5D]" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="bg-transparent text-sm outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-4 w-4 text-[#806A5D]" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`min-w-0 rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-widest transition ${
                  category === item || (!category && item === 'All')
                    ? 'border-[#FF6F61] bg-[#FF6F61] text-black'
                    : 'border-[#E8D8CA] bg-white text-[#4A2F25] hover:border-[#FF6F61]'
                }`}
              >
                <span className="block truncate">{item}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-[#806A5D]">
            {loading ? 'Loading products…' : `${filtered.length} products`}
          </p>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#806A5D]">
            <Filter className="h-4 w-4" />
            {filterState.query ? 'Filtered' : 'All items'}
          </p>
        </div>

        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onPreview={handlePreview}
              onQuickAdd={handleQuickAdd}
            />
          ))}
        </motion.div>

        {!loading && visibleCount < filtered.length && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setVisibleCount((count) => count + 12)}
              className="inline-flex items-center gap-2 rounded-md border border-[#E8D8CA] bg-white px-5 py-3 text-xs font-semibold uppercase tracking-widest text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
            >
              Load more
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      <ProductDetailModal
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null);
        }}
        product={selectedProduct}
      />
    </div>
  );
}

export default ShopPage;