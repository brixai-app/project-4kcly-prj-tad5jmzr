import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

export function CartDrawer({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const { isOpen, setIsOpen, items, updateQuantity, removeItem, subtotal, currency } = useCart() as any;
  const shippingThreshold = 4999;
  const shipping = subtotal >= shippingThreshold || subtotal === 0 ? 0 : 249;
  const total = subtotal + shipping;
  const progress = Math.min(100, (subtotal / shippingThreshold) * 100);

  const formatMoney = (value: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: currency ?? 'INR', maximumFractionDigits: 0 }).format(value ?? 0);

  const handleCheckout = () => {
    setIsOpen?.(false);
    navigate('/checkout');
  };

  return (
    <Dialog.Root open={isOpen ?? false} onOpenChange={(open) => setIsOpen?.(open)}>
      <Dialog.Portal>
        <AnimatePresence>
          {(isOpen ?? false) && (
            <>
              <Dialog.Overlay asChild>
                <motion.div
                  className="fixed inset-0 z-40 bg-[#0a0a0a]/45 backdrop-blur-[2px]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  className={cn(
                    'fixed right-0 top-0 z-50 flex h-full w-full max-w-[440px] flex-col border-l border-[#E8D8CA] bg-[#FFF8F0] shadow-2xl',
                    className
                  )}
                >
                  <div className="flex items-center justify-between border-b border-[#E8D8CA] px-5 py-4">
                    <div className="min-w-0">
                      <Dialog.Title className="truncate font-[Outfit] text-lg font-medium tracking-tight text-[#4A2F25]">
                        Shopping Bag
                      </Dialog.Title>
                      <Dialog.Description className="truncate text-xs uppercase tracking-[0.24em] text-[#806A5D]">
                        {items?.length ?? 0} items
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="inline-flex h-10 w-10 items-center justify-center border border-[#E8D8CA] bg-white text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
                        aria-label="Close cart"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <div className="flex-1 overflow-y-auto px-5 py-4">
                    {items?.length ? (
                      <div className="space-y-4">
                        {items.map((item: any) => (
                          <div key={item?.id ?? item?.productId} className="flex gap-3 border-b border-[#E8D8CA] pb-4">
                            <img
                              src={item?.imageUrl ?? 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85'}
                              alt={item?.name ?? 'Cart item'}
                              crossOrigin="anonymous"
                              className="h-24 w-20 shrink-0 rounded-md object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="truncate font-[Outfit] text-sm font-medium text-[#4A2F25]">{item?.name ?? 'Item'}</p>
                                  <p className="truncate text-xs uppercase tracking-[0.18em] text-[#806A5D]">
                                    {item?.size ?? 'One size'} {item?.color ? `• ${item?.color}` : ''}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    removeItem?.(item?.id);
                                    toast?.message?.('Removed from bag');
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center border border-[#E8D8CA] text-[#806A5D] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
                                  aria-label="Remove item"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-3">
                                <div className="inline-flex items-center border border-[#E8D8CA] bg-white">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity?.(item?.id, Math.max(1, (item?.quantity ?? 1) - 1))}
                                    className="inline-flex h-9 w-9 items-center justify-center text-[#4A2F25] transition hover:text-[#FF6F61]"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="min-w-10 px-2 text-center text-sm font-medium text-[#4A2F25]">{item?.quantity ?? 1}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = Math.min((item?.stock ?? 99), (item?.quantity ?? 1) + 1);
                                      updateQuantity?.(item?.id, next);
                                    }}
                                    className="inline-flex h-9 w-9 items-center justify-center text-[#4A2F25] transition hover:text-[#FF6F61]"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                                <p className="font-[Outfit] text-sm font-semibold text-[#4A2F25]">
                                  {formatMoney((item?.price ?? 0) * (item?.quantity ?? 1))}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                        <div className="mb-4 inline-flex h-16 w-16 items-center justify-center border border-[#E8D8CA] bg-white text-[#FF6F61]">
                          <ShoppingBag className="h-7 w-7" />
                        </div>
                        <p className="font-[Outfit] text-xl font-medium text-[#4A2F25]">Your bag is empty</p>
                        <p className="mt-2 max-w-xs text-sm leading-6 text-[#806A5D]">
                          Add a few pieces from the latest drop and they&apos;ll appear here.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[#E8D8CA] bg-white px-5 py-4">
                    <div className="mb-4 space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-[#806A5D]">Subtotal</span>
                        <span className="font-medium text-[#4A2F25]">{formatMoney(subtotal ?? 0)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-[#806A5D]">Shipping</span>
                        <span className="font-medium text-[#4A2F25]">{shipping === 0 ? 'Free' : formatMoney(shipping)}</span>
                      </div>
                      <div className="h-2 overflow-hidden border border-[#E8D8CA] bg-[#FFF8F0]">
                        <div className="h-full bg-[#FF6F61]" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="text-xs leading-5 text-[#806A5D]">
                        {subtotal >= shippingThreshold
                          ? 'You qualify for free shipping.'
                          : `Add ${formatMoney(shippingThreshold - (subtotal ?? 0))} more for free shipping.`}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => navigate('/shop')}
                        className="flex-1 border border-[#E8D8CA] bg-white px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
                      >
                        Continue Shopping
                      </button>
                      <button
                        type="button"
                        onClick={handleCheckout}
                        className="flex flex-1 items-center justify-center gap-2 bg-[#FF6F61] px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#E9564A]"
                      >
                        Checkout
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-3 text-center text-[11px] uppercase tracking-[0.22em] text-[#806A5D]">
                      Total {formatMoney(total)}
                    </p>
                  </div>
                </motion.aside>
              </Dialog.Content>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default CartDrawer;