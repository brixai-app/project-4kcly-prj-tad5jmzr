import React from 'react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { useCart } from '@/context/CartContext';
import type { CheckoutAddress, CheckoutPayload } from '@/types';

type FieldErrors = Partial<Record<keyof CheckoutAddress | 'notes', string>>;

const initialAddress: CheckoutAddress = {
  fullName: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

export function CheckoutPage() {
  const navigate = useNavigate();
  const { data: session } = useSession?.() ?? { data: null };
  const { items = [], clearCart } = useCart?.() ?? { items: [], clearCart: () => {} };
  const [shippingAddress, setShippingAddress] = useState<CheckoutAddress>(initialAddress);
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + (item?.product?.price ?? 0) * (item?.quantity ?? 0), 0),
    [items],
  );
  const shipping = subtotal > 0 ? 249 : 0;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  const updateField = (key: keyof CheckoutAddress, value: string) =>
    setShippingAddress((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next: FieldErrors = {};
    if (!shippingAddress.fullName.trim()) next.fullName = 'Enter your full name.';
    if (!shippingAddress.email.trim() || !/^\S+@\S+\.\S+$/.test(shippingAddress.email)) next.email = 'Enter a valid email.';
    if (!shippingAddress.addressLine1.trim()) next.addressLine1 = 'Enter your street address.';
    if (!shippingAddress.city.trim()) next.city = 'Enter your city.';
    if (!shippingAddress.state.trim()) next.state = 'Enter your state.';
    if (!shippingAddress.postalCode.trim()) next.postalCode = 'Enter your postal code.';
    if (!shippingAddress.country.trim()) next.country = 'Enter your country.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) {
      toast.error('Your cart is empty.');
      navigate('/shop');
      return;
    }
    if (!validate()) {
      toast.error('Please complete the required fields.');
      return;
    }
    setSubmitting(true);
    try {
      const payload: CheckoutPayload = {
        items: items.map((item) => ({
          productId: item?.productId ?? '',
          quantity: item?.quantity ?? 1,
          selectedSize: item?.selectedSize ?? null,
          selectedColor: item?.selectedColor ?? null,
        })),
        shippingAddress,
        billingAddress: billingSameAsShipping ? shippingAddress : undefined,
        notes: notes.trim() || undefined,
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Order submission failed');
      clearCart?.();
      toast.success('Order placed successfully.');
      navigate('/dashboard');
    } catch {
      toast.error('We could not place your order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-[22px] border border-[#D9CFC5] bg-white px-4 py-3 text-sm text-[#292626] outline-none transition focus:border-[#E94F44]';
  const labelClass = 'mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-[#6F625D]';

  return (
    <div className="bg-[#FFF8F0] px-4 py-8 text-[#292626] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >
          <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-6 shadow-[0_20px_60px_rgba(41,38,38,0.06)]">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F625D]">Checkout</p>
                <h1 className="mt-2 font-[Outfit] text-3xl font-light tracking-tight sm:text-4xl">Secure your NDDN order</h1>
              </div>
              <div className="hidden items-center gap-2 rounded-[22px] border border-[#D9CFC5] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6F625D] sm:flex">
                <Lock className="h-4 w-4" />
                Protected
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                ['fullName', 'Full name'],
                ['email', 'Email address'],
                ['phone', 'Phone number'],
                ['addressLine1', 'Address line 1'],
                ['addressLine2', 'Address line 2'],
                ['city', 'City'],
                ['state', 'State'],
                ['postalCode', 'Postal code'],
                ['country', 'Country'],
              ].map(([key, label]) => (
                <div key={key} className={key === 'addressLine2' ? 'md:col-span-2' : ''}>
                  <label className={labelClass}>{label}</label>
                  <input
                    value={(shippingAddress as Record<string, string>)[key] ?? ''}
                    onChange={(e) => updateField(key as keyof CheckoutAddress, e.target.value)}
                    className={inputClass}
                    autoComplete={key === 'email' ? 'email' : 'on'}
                  />
                  {errors[key as keyof FieldErrors] ? <p className="mt-2 text-xs text-[#C93E35]">{errors[key as keyof FieldErrors]}</p> : null}
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-[22px] border border-[#D9CFC5] bg-[#faf9f6] p-4">
              <input
                id="billingSame"
                type="checkbox"
                checked={billingSameAsShipping}
                onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#E94F44]"
              />
              <label htmlFor="billingSame" className="text-sm text-[#292626]">
                Billing address is the same as shipping address
              </label>
            </div>

            <div className="mt-6">
              <label className={labelClass}>Order notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className={inputClass}
                placeholder="Delivery instructions, gift note, or special requests"
              />
            </div>
          </div>

          <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-6 shadow-[0_20px_60px_rgba(41,38,38,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F625D]">Payment</p>
                <h2 className="mt-2 font-[Outfit] text-2xl font-light">Mock card details</h2>
              </div>
              <CheckCircle2 className="h-5 w-5 text-[#E94F44]" />
            </div>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClass}>Card number</label>
                <input className={inputClass} defaultValue="4242 4242 4242 4242" />
              </div>
              <div>
                <label className={labelClass}>Expiry</label>
                <input className={inputClass} defaultValue="12/28" />
              </div>
              <div>
                <label className={labelClass}>CVC</label>
                <input className={inputClass} defaultValue="123" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting || !items.length}
              className="inline-flex items-center gap-2 rounded-[22px] bg-[#E94F44] px-6 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#C93E35] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Placing order...' : 'Place order'}
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link to="/shop" className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F625D] underline-offset-4 hover:underline">
              Continue shopping
            </Link>
          </div>
        </motion.form>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-6 shadow-[0_20px_60px_rgba(41,38,38,0.06)]">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F625D]">Order summary</p>
            <div className="mt-4 space-y-4">
              {items.length ? (
                items.map((item) => (
                  <div key={`${item?.productId ?? 'item'}-${item?.selectedSize ?? 'na'}`} className="flex gap-3">
                    <img
                      src={item?.product?.images?.[0]?.url ?? 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80'}
                      alt={item?.product?.images?.[0]?.alt ?? item?.product?.name ?? 'Product'}
                      crossOrigin="anonymous"
                      className="h-20 w-16 rounded-[18px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#292626]">{item?.product?.name ?? 'Product'}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#6F625D]">{item?.selectedSize ?? 'One size'}</p>
                      <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold">₹{((item?.product?.price ?? 0) * (item?.quantity ?? 0)).toLocaleString('en-IN')}</span>
                        <span className="text-[#6F625D]">Qty {item?.quantity ?? 0}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#6F625D]">Your cart is empty.</p>
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-[#D9CFC5] pt-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6F625D]">Subtotal</span>
                <span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6F625D]">Shipping</span>
                <span className="font-semibold">₹{shipping.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6F625D]">Tax</span>
                <span className="font-semibold">₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#D9CFC5] pt-3 text-base">
                <span className="font-semibold">Total</span>
                <span className="font-semibold">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <p className="mt-5 text-xs leading-6 text-[#6F625D]">
              {session?.user?.email ? `Signed in as ${session.user.email}. ` : ''}
              By placing this order, you agree to our store policies and secure payment processing.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CheckoutPage;