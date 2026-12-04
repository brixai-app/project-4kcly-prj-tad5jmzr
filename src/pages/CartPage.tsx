import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { CartItem } from '@/types';

export function CartPage() {
  const { items = [], updateQuantity, removeFromCart, clearCart } = useCart() as {
    items?: CartItem[];
    updateQuantity?: (productId: string, quantity: number, selectedSize?: string | null, selectedColor?: string | null) => void;
    removeFromCart?: (productId: string, selectedSize?: string | null, selectedColor?: string | null) => void;
    clearCart?: () => void;
  };

  const subtotal = items.reduce((sum, item) => sum + (item?.product?.price ?? 0) * (item?.quantity ?? 0), 0);
  const shipping = subtotal > 4999 || subtotal === 0 ? 0 : 249;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;
  const progress = Math.min((subtotal / 5000) * 100, 100);

  return (
    <div className="bg-[#FFF8F0] px-4 py-8 text-[#292626] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#6F625D]">Cart</p>
            <h1 className="mt-2 font-[Outfit] text-4xl font-light tracking-tight sm:text-5xl">Your edit, ready to ship</h1>
          </div>
          <Link to="/shop" className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#292626] sm:flex">
            Continue shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {items.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]">
            <section className="rounded-[22px] border border-[#D9CFC5] bg-white p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">{items.length} items</p>
                <button onClick={() => clearCart?.()} className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D] transition hover:text-[#C93E35]">
                  Clear cart
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item) => {
                  const product = item?.product;
                  const image = product?.images?.[0]?.url ?? 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85';
                  return (
                    <motion.article
                      key={`${item?.productId ?? 'item'}-${item?.selectedSize ?? 'na'}-${item?.selectedColor ?? 'na'}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid gap-4 rounded-[18px] border border-[#D9CFC5] p-3 sm:grid-cols-[120px_minmax(0,1fr)]"
                    >
                      <img src={image} alt={product?.name ?? 'Product image'} crossOrigin="anonymous" className="h-36 w-full rounded-[16px] object-cover" />
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6F625D]">{product?.collection ?? product?.category ?? 'Collection'}</p>
                            <h2 className="mt-1 truncate font-[Outfit] text-lg font-medium">{product?.name ?? 'Untitled item'}</h2>
                            <p className="mt-1 text-sm font-semibold text-[#292626]">₹{(product?.price ?? 0).toLocaleString('en-IN')}</p>
                          </div>
                          <button onClick={() => removeFromCart?.(item?.productId ?? '', item?.selectedSize ?? null, item?.selectedColor ?? null)} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D9CFC5] text-[#6F625D] transition hover:border-[#C93E35] hover:text-[#C93E35]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <div className="inline-flex items-center rounded-md border border-[#D9CFC5]">
                            <button onClick={() => updateQuantity?.(item?.productId ?? '', Math.max(1, (item?.quantity ?? 1) - 1), item?.selectedSize ?? null, item?.selectedColor ?? null)} className="px-3 py-2 text-[#6F625D] transition hover:text-[#292626]">
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="min-w-10 px-3 py-2 text-center text-sm font-semibold">{item?.quantity ?? 1}</span>
                            <button onClick={() => updateQuantity?.(item?.productId ?? '', Math.min((product?.stock ?? 99), (item?.quantity ?? 1) + 1), item?.selectedSize ?? null, item?.selectedColor ?? null)} className="px-3 py-2 text-[#6F625D] transition hover:text-[#292626]">
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F625D]">
                            {product?.inStock === false || (product?.stock ?? 0) <= 0 ? 'Out of stock' : `Stock ${product?.stock ?? '—'}`}
                          </p>
                          {item?.selectedSize ? <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F625D]">Size {item.selectedSize}</p> : null}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>

            <aside className="space-y-4 rounded-[22px] border border-[#D9CFC5] bg-white p-4 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Shipping progress</p>
                <div className="mt-3 h-2 overflow-hidden rounded-none bg-[#F1E8DE]">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.6 }} className="h-full bg-[#E94F44]" />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.22em] text-[#6F625D]">
                  <span>{subtotal >= 5000 ? 'Free shipping unlocked' : `₹${(5000 - subtotal).toLocaleString('en-IN')} away`}</span>
                  <Check className="h-4 w-4" />
                </div>
              </div>

              <div className="space-y-3 border-t border-[#D9CFC5] pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6F625D]">Subtotal</span>
                  <span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6F625D]">Shipping</span>
                  <span className="font-semibold">{shipping === 0 ? 'Free' : `₹${shipping.toLocaleString('en-IN')}`}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6F625D]">Tax</span>
                  <span className="font-semibold">₹{tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#D9CFC5] pt-3 text-base">
                  <span className="font-semibold">Total</span>
                  <span className="font-[Outfit] text-xl font-medium">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <Link to="/checkout" className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#E94F44] px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-black transition hover:bg-[#C93E35]">
                Checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/shop" className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#D9CFC5] px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#292626] transition hover:border-[#C93E35] hover:text-[#C93E35]">
                <ShoppingBag className="h-4 w-4" /> Continue shopping
              </Link>
            </aside>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-[22px] border border-[#D9CFC5] bg-white p-8 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#E94F44]" />
            <h2 className="mt-4 font-[Outfit] text-3xl font-light">Your cart is empty</h2>
            <p className="mt-2 text-sm text-[#6F625D]">Add a few pieces from the latest drop and return here to review your edit.</p>
            <Link to="/shop" className="mt-6 inline-flex items-center justify-center gap-2 rounded-md bg-[#E94F44] px-5 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-black transition hover:bg-[#C93E35]">
              Explore collection <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default CartPage;