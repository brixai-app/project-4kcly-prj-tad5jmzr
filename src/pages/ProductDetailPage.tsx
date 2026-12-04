import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Heart, ShoppingCart, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import type { CreateReviewPayload, Product, Review } from '@/types';

export function ProductDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { addToCart } = useCart?.() ?? {};
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '', userName: '' });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoading(true);
      try {
        const [productsRes, reviewsRes] = await Promise.all([
          fetch('/api/products'),
          fetch(`/api/reviews?slug=${encodeURIComponent(slug)}`),
        ]);
        const productsJson = await productsRes.json().catch(() => ({}));
        const reviewsJson = await reviewsRes.json().catch(() => ({}));
        const products: Product[] = productsJson?.data ?? productsJson ?? [];
        const found = products.find((p) => p.slug === slug) ?? null;
        if (!alive) return;
        setProduct(found);
        setReviews(reviewsJson?.data ?? reviewsJson ?? []);
        setRelated(products.filter((p) => p.slug !== slug).slice(0, 4));
        setSelectedSize(found?.sizes?.[0] ?? '');
        setSelectedColor(found?.color ?? '');
        setActiveImage(0);
      } catch {
        if (alive) {
          setProduct(null);
          setReviews([]);
          setRelated([]);
        }
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [slug]);

  const images = useMemo(() => product?.images?.length ? product.images : [{ url: `https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80 || 'nddn')}/1200/800`, alt: product?.name ?? 'Product image' }], [product, slug]);
  const inStock = (product?.inStock ?? true) && (product?.stock ?? 1) > 0;
  const currency = product?.currency ?? 'INR';
  const price = product?.price ?? 0;

  const handleAdd = () => {
    if (!product) return;
    if (!inStock) return toast.error('This item is currently out of stock.');
    addToCart?.(product, quantity, selectedSize || null, selectedColor || null);
    toast.success('Added to cart');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const payload: CreateReviewPayload = {
      productId: product.id,
      rating: Math.max(1, Math.min(5, reviewForm.rating)),
      title: reviewForm.title.trim() || undefined,
      body: reviewForm.body.trim() || undefined,
    };
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Review failed');
      toast.success('Review submitted');
      setReviewForm({ rating: 5, title: '', body: '', userName: '' });
      const refreshed = await fetch(`/api/reviews?slug=${encodeURIComponent(slug)}`);
      const json = await refreshed.json().catch(() => ({}));
      setReviews(json?.data ?? json ?? []);
    } catch {
      toast.error('Unable to submit review');
    }
  };

  return (
    <div className="bg-[#FFF8F0] text-[#292626]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </Link>

        {loading ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="aspect-[4/5] animate-pulse rounded-[22px] bg-white" />
            <div className="space-y-4 rounded-[22px] border border-[#D9CFC5] bg-white p-6" />
          </div>
        ) : product ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="space-y-4">
              <div className="overflow-hidden rounded-[22px] border border-[#D9CFC5] bg-white">
                <motion.img
                  key={images[activeImage]?.url ?? ''}
                  src={images[activeImage]?.url ?? ''}
                  alt={images[activeImage]?.alt ?? product.name}
                  crossOrigin="anonymous"
                  className="aspect-[4/5] w-full object-cover"
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45 }}
                />
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, index) => (
                  <button
                    key={`${img.url}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-md border ${activeImage === index ? 'border-[#E94F44]' : 'border-[#D9CFC5]'}`}
                  >
                    <img src={img.url} alt={img.alt ?? product.name} crossOrigin="anonymous" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </section>

            <motion.section
              className="rounded-[22px] border border-[#D9CFC5] bg-white p-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">{product.collection ?? product.category ?? 'Collection'}</p>
                  <h1 className="mt-2 text-4xl font-light tracking-tight sm:text-5xl">{product.name}</h1>
                </div>
                <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D9CFC5] text-[#292626]">
                  <Heart className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex items-center gap-1 text-[#E94F44]">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="text-sm font-semibold text-[#292626]">{product.rating?.toFixed(1) ?? '4.8'}</span>
                </div>
                <span className="text-sm text-[#6F625D]">({product.reviewCount ?? reviews.length} reviews)</span>
              </div>

              <div className="mt-5 flex items-end gap-3">
                <p className="text-3xl font-semibold">₹{price.toLocaleString('en-IN')}</p>
                {product.compareAtPrice ? <p className="pb-1 text-sm text-[#6F625D] line-through">₹{product.compareAtPrice.toLocaleString('en-IN')}</p> : null}
              </div>

              <p className="mt-5 max-w-xl text-sm leading-6 text-[#6F625D]">{product.description ?? 'An editorial essential with tactile finish and a refined silhouette.'}</p>

              <div className="mt-6 space-y-4">
                {product.sizes?.length ? (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Size</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-0 rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${selectedSize === size ? 'border-[#292626] bg-[#292626] text-white' : 'border-[#D9CFC5] bg-white text-[#292626]'}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Color</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setSelectedColor(product.color ?? '')} className={`rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${selectedColor === (product.color ?? '') ? 'border-[#292626] bg-[#292626] text-white' : 'border-[#D9CFC5] bg-white text-[#292626]'}`}>
                      {product.color ?? 'Default'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-md border border-[#D9CFC5]">
                    <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-4 py-3"><ArrowLeft className="h-4 w-4" /></button>
                    <span className="min-w-10 px-4 py-3 text-center text-sm font-semibold">{quantity}</span>
                    <button type="button" onClick={() => setQuantity((q) => q + 1)} className="px-4 py-3"><ArrowRight className="h-4 w-4" /></button>
                  </div>
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!inStock}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#E94F44] px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-black disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {inStock ? 'Add to cart' : 'Out of stock'}
                  </button>
                </div>

                <div className="flex items-center gap-2 text-sm text-[#6F625D]">
                  <Check className="h-4 w-4 text-[#E94F44]" />
                  {inStock ? `In stock${product.stock ? ` · ${product.stock} available` : ''}` : 'Unavailable'}
                </div>
              </div>
            </motion.section>
          </div>
        ) : (
          <div className="mt-10 rounded-[22px] border border-[#D9CFC5] bg-white p-8 text-center">
            <p className="text-lg font-semibold">Product not found</p>
            <Link to="/shop" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#E94F44]">
              Browse shop <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {product ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <section className="rounded-[22px] border border-[#D9CFC5] bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Reviews</h2>
              <div className="mt-4 space-y-4">
                {reviews.length ? reviews.map((review) => (
                  <article key={review.id} className="rounded-md border border-[#D9CFC5] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{review.userName ?? 'Guest'}</p>
                      <div className="flex items-center gap-1 text-[#E94F44]">
                        {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < review.rating ? 'fill-current' : ''}`} />)}
                      </div>
                    </div>
                    <p className="mt-2 text-sm font-semibold">{review.title ?? 'Verified review'}</p>
                    <p className="mt-1 text-sm leading-6 text-[#6F625D]">{review.body ?? ''}</p>
                  </article>
                )) : <p className="text-sm text-[#6F625D]">No reviews yet. Be the first to share your thoughts.</p>}
              </div>
            </section>

            <section className="rounded-[22px] border border-[#D9CFC5] bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Write a review</h2>
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <button key={rating} type="button" onClick={() => setReviewForm((f) => ({ ...f, rating }))} className={`rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${reviewForm.rating === rating ? 'border-[#292626] bg-[#292626] text-white' : 'border-[#D9CFC5] bg-white text-[#292626]'}`}>
                      {rating} Star
                    </button>
                  ))}
                </div>
                <input value={reviewForm.title} onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))} placeholder="Review title" className="w-full rounded-md border border-[#D9CFC5] bg-white px-4 py-3 text-sm outline-none" />
                <textarea value={reviewForm.body} onChange={(e) => setReviewForm((f) => ({ ...f, body: e.target.value }))} placeholder="Tell us what you think" rows={5} className="w-full rounded-md border border-[#D9CFC5] bg-white px-4 py-3 text-sm outline-none" />
                <button type="submit" className="inline-flex items-center gap-2 rounded-md bg-[#E94F44] px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-black">
                  <Check className="h-4 w-4" />
                  Submit review
                </button>
              </form>
            </section>
          </div>
        ) : null}

        {related.length ? (
          <section className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-light tracking-tight">Related pieces</h2>
              <Link to="/shop" className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">View all</Link>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {related.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default ProductDetailPage;