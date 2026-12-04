import React, { useMemo } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import type { CartItem } from '@/types';

type CartDrawerProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function CartDrawer({ open = false, onOpenChange = () => {} }: CartDrawerProps) {
  const navigate = useNavigate();
  const { items = [], updateQuantity, removeItem, subtotal = 0, currency = '₹' } = useCart() as {
    items?: CartItem[];
    updateQuantity?: (productId: string, quantity: number, selectedSize?: string | null, selectedColor?: string | null) => void;
    removeItem?: (productId: string, selectedSize?: string | null, selectedColor?: string | null) => void;
    subtotal?: number;
    currency?: string;
  };

  const shippingThreshold = 4999;
  const shipping = subtotal >= shippingThreshold || subtotal === 0 ? 0 : 149;
  const total = subtotal + shipping;
  const progress = Math.min(100, (subtotal / shippingThreshold) * 100);

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + (item?.quantity ?? 0), 0), [items]);

  const handleCheckout = () => {
    onOpenChange(false);
    navigate('/checkout');
    toast.message('Proceeding to checkout');
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed right-0 top-0 z-50 h-full w-full max-w-[440px] border-l border-[#D9CFC5] bg-[#FFF8F0] shadow-2xl outline-none">
          <motion.div
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="flex h-full flex-col"
          >
            <div className="flex items-center justify-between border-b border-[#D9CFC5] px-5 py-4">
              <div className="min-w-0">
                <Dialog.Title className="truncate font-[Outfit] text-lg font-medium tracking-tight text-[#292626]">
                  Shopping Bag
                </Dialog.Title>
                <Dialog.Description className="truncate text-xs uppercase tracking-[0.24em] text-[#6F625D]">
                  {itemCount} item{itemCount === 1 ? '' : 's'}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D9CFC5] bg-white text-[#292626] transition hover:border-[#C93E35] hover:text-[#C93E35]"
                  aria-label="Close cart"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              <AnimatePresence initial={false}>
                {items.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="flex h-full flex-col items-center justify-center gap-4 text-center"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D9CFC5] bg-white">
                      <ShoppingBag className="h-6 w-6 text-[#6F625D]" />
                    </div>
                    <div className="max-w-xs">
                      <p className="font-[Outfit] text-xl text-[#292626]">Your bag is empty</p>
                      <p className="mt-2 text-sm leading-6 text-[#6F625D]">
                        Add a few pieces from the latest drop and they&apos;ll appear here.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {items.map((item, index) => {
                      const product = item?.product;
                      const imageUrl = product?.images?.[0]?.url ?? 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85';
                      const size = item?.selectedSize ?? 'One size';
                      const color = item?.selectedColor ?? product?.color ?? 'Default';
                      const lineTotal = (product?.price ?? 0) * (item?.quantity ?? 0);

                      return (
                        <motion.div
                          key={`${item?.productId ?? index}-${size}-${color}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                          className="flex gap-3 rounded-[22px] border border-[#D9CFC5] bg-white p-3"
                        >
                          <img
                            src={imageUrl}
                            alt={product?.images?.[0]?.alt ?? product?.name ?? 'Product image'}
                            crossOrigin="anonymous"
                            className="h-24 w-20 shrink-0 rounded-[18px] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate font-[Outfit] text-sm font-medium text-[#292626]">
                                  {product?.name ?? 'Product'}
                                </p>
                                <p className="mt-1 truncate text-xs uppercase tracking-[0.18em] text-[#6F625D]">
                                  {product?.collection ?? product?.category ?? 'Collection'}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem?.(item?.productId ?? '', item?.selectedSize ?? null, item?.selectedColor ?? null)}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#D9CFC5] text-[#6F625D] transition hover:border-[#C93E35] hover:text-[#C93E35]"
                                aria-label="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#6F625D]">
                              <span className="rounded-md border border-[#D9CFC5] px-2 py-1">Size {size}</span>
                              <span className="rounded-md border border-[#D9CFC5] px-2 py-1">Color {color}</span>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-3">
                              <div className="flex items-center rounded-md border border-[#D9CFC5] bg-[#FFF8F0]">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity?.(item?.productId ?? '', Math.max(1, (item?.quantity ?? 1) - 1), item?.selectedSize ?? null, item?.selectedColor ?? null)}
                                  className="inline-flex h-9 w-9 items-center justify-center text-[#292626] transition hover:text-[#C93E35]"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="min-w-8 px-2 text-center text-sm font-medium text-[#292626]">
                                  {item?.quantity ?? 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity?.(item?.productId ?? '', (item?.quantity ?? 1) + 1, item?.selectedSize ?? null, item?.selectedColor ?? null)}
                                  className="inline-flex h-9 w-9 items-center justify-center text-[#292626] transition hover:text-[#C93E35]"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                              <p className="font-[Outfit] text-sm font-medium text-[#292626]">
                                {currency}
                                {lineTotal.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="border-t border-[#D9CFC5] bg-white px-5 py-4">
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.22em] text-[#6F625D]">
                  <span>Free shipping</span>
                  <span>{currency}{shippingThreshold.toLocaleString()}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F1E8DE]">
                  <div className="h-full rounded-full bg-[#E94F44]" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-2 text-sm text-[#6F625D]">
                  {subtotal >= shippingThreshold ? 'You qualify for free shipping.' : `Add ${currency}${Math.max(0, shippingThreshold - subtotal).toLocaleString()} more for free shipping.`}
                </p>
              </div>

              <div className="space-y-2 border-t border-[#D9CFC5] pt-4">
                <div className="flex items-center justify-between text-sm text-[#6F625D]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#292626]">{currency}{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-[#6F625D]">
                  <span>Shipping</span>
                  <span className="font-medium text-[#292626]">{shipping === 0 ? 'Free' : `${currency}${shipping.toLocaleString()}`}</span>
                </div>
                <div className="flex items-center justify-between pt-2 font-[Outfit] text-base text-[#292626]">
                  <span>Total</span>
                  <span>{currency}{total.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className={cn(
                  'mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E94F44] px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#C93E35]'
                )}
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default CartDrawer;