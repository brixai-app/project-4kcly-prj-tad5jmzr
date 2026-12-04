import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Minus, Plus, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Product, Size } from '@/types';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface ProductDetailModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  product?: Product | null;
}

export function ProductDetailModal({ open = false, onOpenChange = () => {}, product = null }: ProductDetailModalProps) {
  const { addItem } = useCart?.() ?? {};
  const images = product?.images?.length ? product.images : [{ url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85', alt: product?.name ?? 'Product image' }];
  const sizes = product?.sizes?.length ? product.sizes : (product?.variants?.map((v) => v?.size).filter(Boolean) as Size[]) ?? [];
  const colors = product?.colors?.length ? product.colors : (product?.variants?.map((v) => v?.color).filter(Boolean) as string[]) ?? [];
  const stock = product?.stock ?? product?.variants?.reduce((sum, v) => sum + (v?.stock ?? 0), 0) ?? 0;
  const [selectedSize, setSelectedSize] = useState<Size | ''>('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSelectedSize((sizes?.[0] ?? '') as Size | '');
    setSelectedColor(colors?.[0] ?? '');
    setQuantity(1);
  }, [open, product?.id]);

  const currentImage = useMemo(() => images?.[0] ?? null, [images]);
  const canAdd = (stock ?? 0) > 0 && !!product?.id;

  const handleAdd = async () => {
    if (!product?.id || !addItem) return;
    if (!canAdd) {
      toast.error('This piece is currently out of stock.');
      return;
    }
    setLoading(true);
    try {
      await Promise.resolve(
        addItem({
          id: `${product.id}-${selectedSize ?? 'one'}-${selectedColor ?? 'default'}`,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          imageUrl: currentImage?.url ?? '',
          price: product.price,
          currency: product.currency,
          quantity,
          size: selectedSize || undefined,
          color: selectedColor || undefined,
          stock,
        }),
      );
      toast.success(`${product.name} added to cart.`);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-5xl overflow-hidden rounded-t-[28px] border border-[#E8D8CA] bg-[#FFF8F0] shadow-[0_-20px_60px_rgba(74,47,37,0.18)] md:inset-0 md:my-auto md:h-[min(90vh,760px)] md:rounded-[28px]"
                initial={{ y: 40, opacity: 0, scale: 0.98 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 40, opacity: 0, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              >
                <div className="grid h-full md:grid-cols-[1.05fr_0.95fr]">
                  <div className="relative min-h-[320px] overflow-hidden bg-[#faf9f6]">
                    <img
                      src={currentImage?.url ?? ''}
                      alt={currentImage?.alt ?? product?.name ?? 'Product image'}
                      crossOrigin="anonymous"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-4 top-4 flex items-center gap-2 rounded-none border border-[#E8D8CA] bg-white/90 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4A2F25] backdrop-blur">
                      <span className={cn('h-2 w-2 rounded-full', canAdd ? 'bg-[#FF6F61]' : 'bg-[#806A5D]')} />
                      {canAdd ? 'In stock' : 'Sold out'}
                    </div>
                  </div>
                  <div className="flex min-h-0 flex-col p-5 md:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#806A5D]">{product?.collection ?? product?.category ?? 'Collection'}</p>
                        <Dialog.Title className="mt-2 font-[Outfit] text-3xl font-light tracking-tight text-[#4A2F25] md:text-4xl">
                          {product?.name ?? 'Product'}
                        </Dialog.Title>
                      </div>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-[#E8D8CA] bg-white text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </Dialog.Close>
                    </div>

                    <div className="mt-4 flex items-end justify-between gap-4 border-b border-[#E8D8CA] pb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#806A5D]">Price</p>
                        <p className="mt-1 font-[Outfit] text-2xl font-medium text-[#4A2F25]">₹{product?.price?.toLocaleString?.() ?? '0'}</p>
                      </div>
                      <div className="text-right text-sm text-[#806A5D]">
                        <p>{stock} available</p>
                        {product?.compareAtPrice ? <p className="line-through">₹{product.compareAtPrice.toLocaleString()}</p> : null}
                      </div>
                    </div>

                    <div className="mt-5 space-y-5 overflow-y-auto pr-1">
                      <p className="text-sm leading-6 text-[#806A5D]">{product?.description ?? 'A tactile, editorial piece designed for everyday movement and elevated layering.'}</p>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#806A5D]">Size</p>
                          <p className="text-xs text-[#806A5D]">{selectedSize ? `Selected ${selectedSize}` : 'Choose a size'}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {sizes?.length ? sizes.map((size) => (
                            <button
                              key={String(size)}
                              type="button"
                              onClick={() => setSelectedSize(size)}
                              className={cn(
                                'min-w-0 border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition',
                                selectedSize === size
                                  ? 'border-[#FF6F61] bg-[#FF6F61] text-black'
                                  : 'border-[#E8D8CA] bg-white text-[#4A2F25] hover:border-[#FF6F61]',
                              )}
                            >
                              {String(size)}
                            </button>
                          )) : <p className="text-sm text-[#806A5D]">One size available.</p>}
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#806A5D]">Color</p>
                          <p className="text-xs text-[#806A5D]">{selectedColor || 'Choose a color'}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {colors?.length ? colors.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setSelectedColor(color)}
                              className={cn(
                                'inline-flex items-center gap-2 border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition',
                                selectedColor === color
                                  ? 'border-[#FF6F61] bg-[#FF6F61] text-black'
                                  : 'border-[#E8D8CA] bg-white text-[#4A2F25] hover:border-[#FF6F61]',
                              )}
                            >
                              <span className="h-2.5 w-2.5 rounded-full border border-[#E8D8CA]" style={{ backgroundColor: color }} />
                              <span className="truncate">{color}</span>
                            </button>
                          )) : <p className="text-sm text-[#806A5D]">Color details will appear here.</p>}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#E8D8CA] pt-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            className="inline-flex h-10 w-10 items-center justify-center border border-[#E8D8CA] bg-white text-[#4A2F25] transition hover:border-[#FF6F61]"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-10 text-center text-sm font-semibold text-[#4A2F25]">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(Math.max(stock, 1), q + 1))}
                            className="inline-flex h-10 w-10 items-center justify-center border border-[#E8D8CA] bg-white text-[#4A2F25] transition hover:border-[#FF6F61]"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={handleAdd}
                          disabled={!canAdd || loading}
                          className="inline-flex items-center gap-2 bg-[#FF6F61] px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#E9564A] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {loading ? 'Adding' : 'Add to cart'}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-[#806A5D]">
                        <Check className="h-4 w-4 text-[#FF6F61]" />
                        <span>Secure checkout and fast dispatch.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export default ProductDetailModal;