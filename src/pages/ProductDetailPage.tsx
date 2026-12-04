import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import type { Product, ProductDetailPayload } from '@/types';
import { ProductGallery, CheckoutPanel } from '@/components/StorefrontParts';

export function ProductDetailPage() {
  const { id } = useParams<{ id?: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(id ?? '')}`, { signal: controller.signal });
        const payload = (await res.json()) as ProductDetailPayload & { message?: string; success?: boolean };
        if (!res.ok || payload?.success === false) throw new Error(payload?.message ?? 'Unable to load product.');
        if (!active) return;
        setProduct(payload?.product ?? null);
        setRelatedProducts(payload?.relatedProducts ?? []);
      } catch (err) {
        if (!active || (err as { name?: string })?.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unable to load product.';
        setError(message);
        setProduct(null);
        setRelatedProducts([]);
        toast.error(message);
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) loadProduct();
    else {
      setLoading(false);
      setError('Product not found.');
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [id]);

  const galleryProducts = useMemo(() => {
    if (product) return [product, ...relatedProducts].filter(Boolean);
    return [];
  }, [product, relatedProducts]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-16">
        <div className="w-full max-w-xl rounded-[24px] border border-[#E8D8CA] bg-white p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#806A5D]">Loading product</p>
          <p className="mt-3 text-2xl font-light text-[#4A2F25]">Gathering the latest details.</p>
        </div>
      </div>
    );
  }

  if (!product || error) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4 py-16">
        <div className="w-full max-w-xl rounded-[24px] border border-[#E8D8CA] bg-white p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#806A5D]">Product unavailable</p>
          <h1 className="mt-3 text-3xl font-light text-[#4A2F25]">We couldn&apos;t find this piece.</h1>
          <p className="mt-3 text-sm leading-6 text-[#806A5D]">{error || 'The product may have been removed or is temporarily unavailable.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <ProductGallery products={galleryProducts} />
        <CheckoutPanel className="lg:sticky lg:top-6" />
      </div>
    </div>
  );
}

export default ProductDetailPage;