import React, { useEffect, useMemo, useState } from 'react';
import type { NormalizedProduct, Product } from '@/types';
import { Hero, TrendingDrop, CategoryShowcase, BrandManifesto, Newsletter } from '@/components/StorefrontParts';
import ProductDetailModal from '@/components/ProductDetailModal';

export function Home() {
  const [products, setProducts] = useState<NormalizedProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const json = await res.json().catch(() => null);
        const rawProducts: Product[] = Array.isArray(json?.data) ? json.data : Array.isArray(json?.products) ? json.products : [];
        if (!active) return;
        const normalized = rawProducts.map((product) => {
          const image = product?.images?.[0]?.url ?? 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85';
          const price = product?.price ?? 0;
          const compareAt = product?.compareAtPrice;
          return {
            ...product,
            title: product?.name ?? 'Untitled',
            imageUrl: image,
            imageAlt: product?.images?.[0]?.alt ?? product?.name ?? 'Product image',
            priceLabel: `₹${price.toLocaleString('en-IN')}`,
            compareAtPriceLabel: compareAt ? `₹${compareAt.toLocaleString('en-IN')}` : undefined,
            isOnSale: Boolean(compareAt && compareAt > price),
            isNew: Boolean(product?.createdAt),
            availableSizes: product?.sizes ?? [],
            availableColors: product?.colors ?? [],
          };
        });
        setProducts(normalized);
      } catch {
        if (active) setProducts([]);
      }
    };
    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const featured = useMemo(() => products.filter((p) => p?.featured ?? false).slice(0, 8), [products]);
  const trending = useMemo(() => (featured.length > 0 ? featured : products.slice(0, 8)), [featured, products]);

  return (
    <main className="bg-[#FFF8F0] text-[#4A2F25]">
      <Hero />
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-2 sm:px-6 lg:px-8">
        <TrendingDrop products={trending} />
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <CategoryShowcase />
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <BrandManifesto />
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Newsletter />
      </section>
      <ProductDetailModal open={Boolean(selectedProduct)} onOpenChange={(open) => !open && setSelectedProduct(null)} product={selectedProduct} />
    </main>
  );
}

export default Home;