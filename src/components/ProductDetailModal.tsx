import React, { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ShoppingBag, Minus, Plus, Shield, Truck, Star } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';

export interface ProductDetailModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  product?: Product | null;
}

export function ProductDetailModal({ open = false, onOpenChange = () => {}, product = null }: ProductDetailModalProps) {
  const { addToCart } = useCart?.() ?? {};
  const images = useMemo(() => product?.images?.filter((img) => !!img?.url) ?? [], [product]);
  const sizes = useMemo(() => product?.sizes?.filter(Boolean) ?? [], [product]);
  const colors = useMemo(() => (product?.color ? [product.color] : []), [product]);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSelectedSize(sizes?.[0] ?? '');
    setSelectedColor(colors?.[0] ?? '');
    setQty(1);
    setAdded(false);
  }, [product?.id, sizes, colors]);

  const price = product?.price ?? 0;
  const compareAt = product?.compareAtPrice ?? null;
  const currency = product?.currency ?? '₹';
  const inStock = product?.inStock ?? true;
  const stock = product?.stock ?? 0;
  const primaryImage = images?.[0]?.url ?? 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85';

  const handleAdd = () => {
    if (!product) return;
    if (sizes.length > 0 && !selectedSize) {
      toast.error('Please select a size.');
      return;
    }
    if (typeof addToCart === 'function') {
      addToCart(product, qty, selectedSize || null, selectedColor || null);
      setAdded(true);
      toast.success('Added to cart');
      window.setTimeout(() => setAdded(false), 1600);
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
                className="fixed inset-x-0 top-0 z-50 mx-auto flex h-full w-full max-w-6xl items-center justify-center p-3 sm:p-6"
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.98 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                <div className="relative grid max-h-[92vh] w-full overflow-hidden rounded-[22px] border border-[#D9CFC5] bg-[#FFF8F0] shadow-2xl md:grid-cols-[1.05fr_0.95fr]">
                  <Dialog.Close className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D9CFC5] bg-white text-[#292626] transition hover:bg-[#E94F44] hover:text-black">
                    <X className="h-4 w-4" />
                  </Dialog.Close>

                  <div className="relative min-h-[320px] overflow-hidden bg-[#faf9f6]">
                    <img
                      src={primaryImage}
                      alt={product?.images?.[0]?.alt ?? product?.name ?? 'Product image'}
                      crossOrigin="anonymous"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-4 top-4 flex items-center gap-2 rounded-md bg-white/90 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#292626]">
                      <Star className="h-3.5 w-3.5 fill-[#E94F44] text-[#E94F44]" />
                      Quick View
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                      <div className="max-w-[70%] rounded-md bg-white/92 px-3 py-2 text-xs font-medium text-[#6F625D] backdrop-blur">
                        {product?.collection ?? product?.category ?? 'Editorial Drop'}
                      </div>
                      <div className="rounded-md bg-[#E94F44] px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-black">
                        {inStock ? 'In stock' : 'Sold out'}
                      </div>
                    </div>
                  </div>

                  <div className="flex min-h-0 flex-col overflow-y-auto p-5 sm:p-7">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6F625D]">
                          {product?.category ?? 'Collection'}
                        </p>
                        <h2 className="font-[Outfit,sans-serif] text-3xl font-light tracking-tight text-[#292626] sm:text-4xl">
                          {product?.name ?? 'Untitled Product'}
                        </h2>
                        <p className="max-w-xl text-sm leading-6 text-[#6F625D]">
                          {product?.description ?? 'A refined wardrobe piece designed for tactile wear, clean layering, and everyday movement.'}
                        </p>
                      </div>

                      <div className="flex items-end gap-3">
                        <div className="text-2xl font-semibold text-[#292626]">
                          {currency}
                          {price.toLocaleString()}
                        </div>
                        {compareAt ? (
                          <div className="pb-1 text-sm text-[#6F625D] line-through">
                            {currency}
                            {compareAt.toLocaleString()}
                          </div>
                        ) : null}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-[18px] border border-[#D9CFC5] bg-white p-4">
                          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6F625D]">
                            <Truck className="h-4 w-4" />
                            Delivery
                          </div>
                          <p className="text-sm text-[#292626]">Fast dispatch with tracked shipping and careful packaging.</p>
                        </div>
                        <div className="rounded-[18px] border border-[#D9CFC5] bg-white p-4">
                          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6F625D]">
                            <Shield className="h-4 w-4" />
                            Assurance
                          </div>
                          <p className="text-sm text-[#292626]">{stock > 0 ? `${stock} pieces available now.` : 'Low stock. Restock timing may vary.'}</p>
                        </div>
                      </div>

                      {sizes.length > 0 ? (
                        <div className="space-y-2">
                          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6F625D]">Size</div>
                          <div className="flex flex-wrap gap-2">
                            {sizes.map((size) => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => setSelectedSize(size)}
                                className={cn(
                                  'min-w-0 rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition',
                                  selectedSize === size
                                    ? 'border-[#E94F44] bg-[#E94F44] text-black'
                                    : 'border-[#D9CFC5] bg-white text-[#292626] hover:border-[#C93E35]'
                                )}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {colors.length > 0 ? (
                        <div className="space-y-2">
                          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6F625D]">Color</div>
                          <div className="flex flex-wrap gap-2">
                            {colors.map((color) => (
                              <button
                                key={color}
                                type="button"
                                onClick={() => setSelectedColor(color)}
                                className={cn(
                                  'min-w-0 rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition',
                                  selectedColor === color
                                    ? 'border-[#E94F44] bg-[#E94F44] text-black'
                                    : 'border-[#D9CFC5] bg-white text-[#292626] hover:border-[#C93E35]'
                                )}
                              >
                                {color}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center rounded-md border border-[#D9CFC5] bg-white">
                          <button type="button" onClick={() => setQty((v) => Math.max(1, v - 1))} className="px-3 py-3 text-[#292626]">
                            <Minus className="h-4 w-4" />
                          </button>
                          <div className="min-w-10 px-3 text-center text-sm font-semibold text-[#292626]">{qty}</div>
                          <button type="button" onClick={() => setQty((v) => v + 1)} className="px-3 py-3 text-[#292626]">
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleAdd}
                          className="inline-flex items-center gap-2 rounded-md bg-[#E94F44] px-5 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#C93E35]"
                        >
                          {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                          {added ? 'Added' : 'Add to cart'}
                        </button>
                      </div>

                      <AnimatePresence>
                        {added ? (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            className="rounded-[18px] border border-[#D9CFC5] bg-white px-4 py-3 text-sm text-[#292626]"
                          >
                            Added to cart with your selected options.
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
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