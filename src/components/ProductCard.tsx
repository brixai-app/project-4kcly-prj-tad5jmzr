import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/types';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import ProductDetailModal from '@/components/ProductDetailModal';

type ProductCardProps = {
  product?: Product | null;
  className?: string;
};

export function ProductCard({ product = null, className = '' }: ProductCardProps) {
  const { addToCart } = useCart?.() ?? {};
  const [open, setOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(product?.sizes?.[0] ?? null);
  const image = useMemo(() => product?.images?.[0]?.url ?? `https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80 ?? 'nddn'}/1200/1600`, [product?.images, product?.slug]);
  const alt = product?.images?.[0]?.alt ?? product?.name ?? 'Product image';
  const currency = product?.currency ?? '₹';
  const price = `${currency}${Number(product?.price ?? 0).toLocaleString('en-IN')}`;
  const compare = product?.compareAtPrice ? `${currency}${Number(product?.compareAtPrice).toLocaleString('en-IN')}` : '';
  const inStock = (product?.inStock ?? true) && (product?.stock ?? 0) !== 0;
  const rating = Number(product?.rating ?? 0);

  const handleQuickAdd = () => {
    if (!product || !inStock) return toast.error('This piece is currently out of stock.');
    if ((product?.sizes?.length ?? 0) > 0 && !selectedSize) return toast.error('Please select a size first.');
    addToCart?.({ product, quantity: 1, selectedSize, selectedColor: product?.color ?? null });
    toast.success(`${product?.name ?? 'Item'} added to cart.`);
  };

  if (!product) return null;

  return (
    <>
      <motion.article layout whileHover={{ y: -4 }} className={cn('group relative overflow-hidden rounded-[22px] border border-[#D9CFC5] bg-white', className)}>
        <Link to={`/product/${product.slug}`} className="block">
          <div className="relative aspect-[3/4] overflow-hidden bg-[#faf9f6]">
            <img src={image} alt={alt} crossOrigin="anonymous" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute left-3 top-3 flex items-center gap-2">
              {!inStock ? <span className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#292626]">Sold out</span> : null}
              {product.featured ? <span className="rounded-md bg-[#E94F44] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-black">Featured</span> : null}
            </div>
            <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-md border border-[#D9CFC5] bg-white/95 text-[#292626] transition hover:bg-[#FFF8F0]">
              <Eye className="h-4 w-4" />
            </button>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3">
              <div className="flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#292626]">
                <Heart className="h-3.5 w-3.5" />
                <span>{product.collection ?? product.category ?? 'Collection'}</span>
              </div>
              <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleQuickAdd(); }} className="translate-y-2 rounded-md bg-[#E94F44] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-black opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <span className="inline-flex items-center gap-2"><ShoppingBag className="h-3.5 w-3.5" />Quick Add</span>
              </button>
            </div>
          </div>
        </Link>
        <div className="space-y-2 p-4">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="min-w-0">
              <Link to={`/product/${product.slug}`} className="block truncate text-sm font-semibold tracking-tight text-[#292626]">{product.name}</Link>
              <p className="truncate text-xs uppercase tracking-[0.2em] text-[#6F625D]">{product.collection ?? product.category ?? 'New Drop'}</p>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-sm font-semibold text-[#292626]">{price}</div>
              {compare ? <div className="text-xs text-[#6F625D] line-through">{compare}</div> : null}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 text-xs text-[#6F625D]">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-[#E94F44] text-[#E94F44]" />
              <span>{rating > 0 ? rating.toFixed(1) : 'New'}</span>
              <span>·</span>
              <span>{product.reviewCount ?? 0} reviews</span>
            </div>
            <button type="button" onClick={() => setOpen(true)} className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#292626] underline-offset-4 hover:underline">
              Preview
            </button>
          </div>
          {(product.sizes?.length ?? 0) > 0 ? (
            <div className="flex flex-wrap gap-2">
              {product.sizes?.slice(0, 4).map((size) => (
                <button key={size} type="button" onClick={() => setSelectedSize(size)} className={cn('min-w-0 rounded-md border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] transition', selectedSize === size ? 'border-[#E94F44] bg-[#E94F44] text-black' : 'border-[#D9CFC5] bg-white text-[#292626]')}>
                  {size}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </motion.article>
      <ProductDetailModal product={product} open={open} onOpenChange={setOpen} />
    </>
  );
}

export default ProductCard;