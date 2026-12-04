import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Filter, RefreshCw, Search, Sliders } from 'lucide-react';
import { motion } from 'framer-motion';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';
import type { FilterState, PaginatedResponse, Product } from '@/types';
import ProductCard from '@/components/ProductCard';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [sortBy, setSortBy] = useState<FilterState['sortBy']>('featured');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/products', { signal: controller.signal });
        const json = await res.json();
        const payload = (json?.data ?? json) as PaginatedResponse<Product> | Product[] | { products?: Product[]; items?: Product[] };
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray((payload as PaginatedResponse<Product>)?.data)
            ? (payload as PaginatedResponse<Product>).data
            : Array.isArray((payload as { products?: Product[] })?.products)
              ? (payload as { products?: Product[] }).products ?? []
              : Array.isArray((payload as { items?: Product[] })?.items)
                ? (payload as { items?: Product[] }).items ?? []
                : [];
        setProducts(list.filter(Boolean));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to load products.');
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    setQuery(q);
  }, [searchParams]);

  const normalized = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const haystack = [p.name, p.description, p.category, p.collection, p.color].filter(Boolean).join(' ').toLowerCase();
      return !q || haystack.includes(q);
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return (a.price ?? 0) - (b.price ?? 0);
      if (sortBy === 'price-desc') return (b.price ?? 0) - (a.price ?? 0);
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === 'newest') return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
      return Number(!!b.featured) - Number(!!a.featured) || new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
    });
  }, [products, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(normalized.length / pageSize));
  const visible = normalized.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [query, sortBy]);

  const categories = useMemo(() => Array.from(new Set(products.map((p) => p.category?.trim()).filter(Boolean) as string[])).slice(0, 8), [products]);

  const applySearch = () => {
    const next = new URLSearchParams(searchParams);
    if (query.trim()) next.set('q', query.trim());
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="bg-[#FFF8F0] text-[#292626]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#6F625D]">Shop</p>
            <h1 className="mt-2 font-[Outfit] text-4xl font-light tracking-tight sm:text-5xl">Editorial essentials, live and shoppable.</h1>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 rounded-[22px] border border-[#D9CFC5] bg-white px-4 py-3">
              <Search className="h-4 w-4 text-[#6F625D]" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applySearch()} placeholder="Search products" className="w-56 bg-transparent text-sm outline-none placeholder:text-[#6F625D] sm:w-72" />
            </div>
            <button onClick={applySearch} className="inline-flex items-center justify-center gap-2 rounded-md bg-[#E94F44] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-black transition hover:bg-[#C93E35]">
              <Search className="h-4 w-4" />
              Search
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 rounded-[22px] border border-[#D9CFC5] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-wrap gap-2">
            {categories.map((category) => (
              <button key={category} onClick={() => setSearchParams((prev) => { const next = new URLSearchParams(prev); next.set('q', category); return next; }, { replace: true })} className="min-w-0 rounded-md border border-[#D9CFC5] px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[#292626] transition hover:border-[#E94F44] hover:text-[#E94F44]">
                <span className="block truncate">{category}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => { setQuery(''); setSearchParams({}, { replace: true }); }} className="inline-flex items-center gap-2 rounded-md border border-[#D9CFC5] px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[#292626] transition hover:border-[#E94F44] hover:text-[#E94F44]">
              <RefreshCw className="h-4 w-4" />
              Reset
            </button>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="inline-flex items-center gap-2 rounded-md border border-[#D9CFC5] px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[#292626] transition hover:border-[#E94F44] hover:text-[#E94F44]">
                  <Sliders className="h-4 w-4" />
                  Sort
                  <ChevronDown className="h-4 w-4" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="z-50 min-w-44 rounded-[22px] border border-[#D9CFC5] bg-white p-2 shadow-lg">
                  {(['featured', 'newest', 'price-asc', 'price-desc', 'rating'] as const).map((opt) => (
                    <DropdownMenu.Item key={opt} onSelect={() => setSortBy(opt)} className={cn('cursor-pointer rounded-md px-3 py-2 text-sm outline-none transition hover:bg-[#FFF8F0]', sortBy === opt && 'bg-[#FFF8F0]')}>
                      {opt.replace('-', ' ')}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="rounded-[22px] border border-[#D9CFC5] bg-white p-4">
            <div className="mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#E94F44]" />
              <h2 className="min-w-0 text-sm font-semibold uppercase tracking-widest">Filters</h2>
            </div>
            <div className="flex flex-col gap-2.5">
              <Link to="/shop" className="rounded-md border border-[#D9CFC5] px-3 py-2 text-sm text-[#292626] transition hover:border-[#E94F44] hover:text-[#E94F44]">All products</Link>
              {categories.map((category) => (
                <button key={category} onClick={() => setSearchParams((prev) => { const next = new URLSearchParams(prev); next.set('q', category); return next; }, { replace: true })} className="min-w-0 rounded-md border border-[#D9CFC5] px-3 py-2 text-left text-sm text-[#292626] transition hover:border-[#E94F44] hover:text-[#E94F44]">
                  <span className="block truncate">{category}</span>
                </button>
              ))}
            </div>
          </aside>

          <section>
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-[22px] border border-[#D9CFC5] bg-white" />)}
              </div>
            ) : error ? (
              <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-8 text-center">
                <p className="text-sm text-[#6F625D]">{error}</p>
              </div>
            ) : visible.length ? (
              <>
                <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {visible.map((product) => <ProductCard key={product.id} product={product} />)}
                </motion.div>
                <div className="mt-8 flex items-center justify-between gap-3">
                  <p className="text-sm text-[#6F625D]">Page {page} of {totalPages}</p>
                  <div className="flex items-center gap-2">
                    <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-md border border-[#D9CFC5] px-3 py-2 text-xs font-semibold uppercase tracking-widest disabled:opacity-40">
                      Prev
                    </button>
                    <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="rounded-md border border-[#D9CFC5] px-3 py-2 text-xs font-semibold uppercase tracking-widest disabled:opacity-40">
                      Next
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-10 text-center">
                <p className="text-lg font-medium">No products found.</p>
                <p className="mt-2 text-sm text-[#6F625D]">Try a different search or clear filters.</p>
                <button onClick={() => { setQuery(''); setSearchParams({}, { replace: true }); }} className="mt-5 inline-flex items-center justify-center rounded-md bg-[#E94F44] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-black hover:bg-[#C93E35]">
                  Clear search
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default ShopPage;