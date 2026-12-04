import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, Heart, Plus, ShoppingBag, Star } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Product, Size } from '@/types';
import { useCart } from '@/context/CartContext';

type ProductCardProps = {
  product?: Product;
  onPreview?: (product: Product) => void;
  onQuickAdd?: (product: Product, size?: Size, color?: string) => void;
  className?: string;
};

export function ProductCard({
  product,
  onPreview,
  onQuickAdd,
  className = '',
}: ProductCardProps) {
  const { addItem } = useCart?.() ?? ({ addItem: undefined } as any);
  const [selectedSize, setSelectedSize] = useState<Size | undefined>(product?.sizes?.[0]);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(product?.colors?.[0]);

  const image = useMemo(
    () => product?.images?.sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0))?.[0]?.url ?? `https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80 ?? product?.id ?? 'nddn-product')}/1200/1600`,
    [product?.images, product?.slug, product?.id]
  );

  const alt = product?.images?.[0]?.alt ?? product?.name ?? 'Product image';
  const priceLabel = `₹${Number(product?.price ?? 0).toLocaleString('en-IN')}`;
  const compareLabel = product?.compareAtPrice ? `₹${Number(product?.compareAtPrice).toLocaleString('en-IN')}` : '';
  const isOnSale = Boolean(product?.compareAtPrice && product?.compareAtPrice > (product?.price ?? 0));
  const isNew = Boolean(product?.createdAt && Date.now() - new Date(product.createdAt).getTime() < 1000 * 60 * 60 * 24 * 21);

  const handleQuickAdd = () => {
    if (!product) return;
    const payload = {
      id: crypto.randomUUID(),
      productId: product.id,
      name: product.name,
      slug: product.slug,
      imageUrl: image,
      price: product.price,
      currency: product.currency ?? 'INR',
      quantity: 1,
      size: selectedSize,
      color: selectedColor,
      stock: product.stock ?? 0,
    };
    if (typeof onQuickAdd === 'function') onQuickAdd(product, selectedSize, selectedColor);
    else if (typeof addItem === 'function') addItem(payload);
    toast.success(`${product.name ?? 'Item'} added to cart`);
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className={cn('group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-[#E8D8CA] bg-white shadow-[0_10px_30px_rgba(74,47,37,0.06)]', className)}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#faf9f6]">
        <img
          src={image}
          alt={alt}
          crossOrigin="anonymous"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {isNew ? <span className="bg-[#FF6F61] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-black">New</span> : null}
          {isOnSale ? <span className="bg-[#FFF1A8] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A2F25]">Sale</span> : null}
        </div>
        <button
          type="button"
          onClick={() => onPreview?.(product as Product)}
          className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center border border-[#E8D8CA] bg-white/95 text-[#4A2F25] transition hover:bg-[#FF6F61] hover:text-black"
          aria-label="Preview product"
        >
          <Eye className="h-4 w-4" />
        </button>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-[#0a0a0a]/55 via-[#0a0a0a]/10 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-2 bg-[#FF6F61] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-[#E9564A]"
          >
            <Plus className="h-4 w-4" />
            Quick Add
          </button>
          <button
            type="button"
            onClick={() => onPreview?.(product as Product)}
            className="inline-flex items-center gap-2 border border-white/70 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition hover:bg-white hover:text-[#4A2F25]"
          >
            <ArrowRight className="h-4 w-4" />
            View
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.22em] text-[#806A5D]">{product?.collection ?? product?.category ?? 'Collection'}</p>
          <h3 className="mt-1 truncate text-base font-semibold text-[#4A2F25]">{product?.name ?? 'Untitled Product'}</h3>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-[#4A2F25]">{priceLabel}</span>
            {isOnSale ? <span className="text-xs text-[#806A5D] line-through">{compareLabel}</span> : null}
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-[#806A5D]">
            <Star className="h-3.5 w-3.5 fill-[#FF6F61] text-[#FF6F61]" />
            <span>{(product?.rating ?? 4.8).toFixed(1)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(product?.sizes ?? []).slice(0, 4).map((size) => (
            <button
              key={String(size)}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={cn(
                'min-w-0 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] transition',
                selectedSize === size ? 'border-[#4A2F25] bg-[#4A2F25] text-white' : 'border-[#E8D8CA] bg-white text-[#4A2F25] hover:border-[#FF6F61]'
              )}
            >
              {String(size)}
            </button>
          ))}
          {(product?.colors ?? []).slice(0, 4).map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setSelectedColor(color)}
              className={cn(
                'min-w-0 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] transition',
                selectedColor === color ? 'border-[#FF6F61] bg-[#FFF1A8] text-[#4A2F25]' : 'border-[#E8D8CA] bg-white text-[#4A2F25] hover:border-[#FF6F61]'
              )}
            >
              {color}
            </button>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#806A5D]">
            <ShoppingBag className="h-4 w-4" />
            <span>{product?.inStock ?? (product?.stock ?? 0) > 0 ? 'In stock' : 'Sold out'}</span>
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!(product?.inStock ?? (product?.stock ?? 0) > 0)}
            className="inline-flex items-center gap-2 border border-[#E8D8CA] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A2F25] transition hover:border-[#FF6F61] hover:bg-[#FF6F61] hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Heart className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default ProductCard;