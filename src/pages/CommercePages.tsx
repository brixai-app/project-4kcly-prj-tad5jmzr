import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRight, CreditCard, ShoppingBag, Shield, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { AuthModal } from '@/components/AuthModal';
import { CartEditor, CheckoutPanel, DashboardPanel } from '@/components/StorefrontParts';
import type { Order, AuthUserPayload } from '@/types';

type SessionUser = AuthUserPayload | null;

function useAuthSession() {
  const [user, setUser] = useState<SessionUser>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/auth/session', { credentials: 'include' });
        const json = await res.json().catch(() => null);
        if (!active) return;
        setUser(json?.data?.user ?? null);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);
  return { user, loading };
}

export function CartPage() {
  const { items, subtotal, currency } = useCart();
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#806A5D]">Cart</p>
          <h1 className="mt-2 font-[Outfit] text-3xl font-light tracking-tight text-[#4A2F25] sm:text-4xl">Your selected pieces</h1>
        </div>
        <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#4A2F25]">
          Continue shopping <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <CartEditor className="rounded-[24px] border border-[#E8D8CA] bg-white p-4 shadow-[0_18px_60px_rgba(74,47,37,0.06)]" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#E8D8CA] bg-[#FFF8F0] px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#806A5D]">Subtotal</p>
          <p className="mt-1 font-[Outfit] text-xl text-[#4A2F25]">{currency ?? 'INR'} {subtotal.toLocaleString('en-IN')}</p>
        </div>
        <p className="text-sm text-[#806A5D]">{items.length} item{items.length === 1 ? '' : 's'} in cart</p>
      </div>
    </section>
  );
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const handleCheckout = async () => {
    if (!items.length) {
      toast.error('Your cart is empty.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ items }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message ?? 'Unable to place order.');
      clearCart?.();
      toast.success('Order placed successfully.');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#806A5D]">Checkout</p>
          <h1 className="mt-2 font-[Outfit] text-3xl font-light tracking-tight text-[#4A2F25] sm:text-4xl">Secure your order</h1>
        </div>
        <button
          type="button"
          onClick={handleCheckout}
          disabled={submitting || !items.length}
          className="inline-flex items-center gap-2 rounded-md bg-[#FF6F61] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-black transition hover:bg-[#E9564A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <CreditCard className="h-4 w-4" /> {submitting ? 'Processing' : 'Place order'}
        </button>
      </div>
      <CheckoutPanel className="rounded-[24px] border border-[#E8D8CA] bg-white p-4 shadow-[0_18px_60px_rgba(74,47,37,0.06)]" />
      <div className="mt-4 rounded-[24px] border border-[#E8D8CA] bg-[#FFF8F0] p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#806A5D]">Estimated total</p>
        <p className="mt-1 font-[Outfit] text-2xl text-[#4A2F25]">₹{subtotal.toLocaleString('en-IN')}</p>
      </div>
    </section>
  );
}

export function DashboardPage() {
  const { user, loading } = useAuthSession();
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/orders', { credentials: 'include' });
        const json = await res.json().catch(() => null);
        if (!active) return;
        setOrders(json?.data ?? []);
      } catch {
        if (active) setOrders([]);
      }
    };
    if (user?.id) load();
    return () => {
      active = false;
    };
  }, [user?.id]);
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#806A5D]">Dashboard</p>
          <h1 className="mt-2 font-[Outfit] text-3xl font-light tracking-tight text-[#4A2F25] sm:text-4xl">Account and order history</h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-md border border-[#E8D8CA] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[#4A2F25]">
          <Shield className="h-4 w-4" /> {loading ? 'Loading' : user?.email ?? 'Guest'}
        </div>
      </div>
      <DashboardPanel className="rounded-[24px] border border-[#E8D8CA] bg-white p-4 shadow-[0_18px_60px_rgba(74,47,37,0.06)]" />
      <div className="mt-4 rounded-[24px] border border-[#E8D8CA] bg-[#FFF8F0] p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#806A5D]">Recent orders</p>
        <div className="mt-3 space-y-3">
          {orders.length ? orders.map((order) => (
            <div key={order.id} className="flex items-center justify-between gap-3 rounded-md border border-[#E8D8CA] bg-white px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#4A2F25]">Order {order.id}</p>
                <p className="text-xs text-[#806A5D]">{order.status}</p>
              </div>
              <p className="text-sm font-semibold text-[#4A2F25]">₹{order.total.toLocaleString('en-IN')}</p>
            </div>
          )) : <p className="text-sm text-[#806A5D]">No orders yet.</p>}
        </div>
      </div>
    </section>
  );
}

export function LoginPage() {
  const [open, setOpen] = useState(true);
  return (
    <section className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl rounded-[24px] border border-[#E8D8CA] bg-white p-6 shadow-[0_18px_60px_rgba(74,47,37,0.06)]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#FF6F61] text-black">
            <User className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#806A5D]">Access</p>
            <h1 className="font-[Outfit] text-3xl font-light tracking-tight text-[#4A2F25]">Sign in to NDDN Store</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-[#806A5D]">Manage your profile, track orders, and continue checkout with a secure account.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-md bg-[#FF6F61] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-black transition hover:bg-[#E9564A]">
            Open sign in <ArrowRight className="h-4 w-4" />
          </button>
          <Link to="/shop" className="inline-flex items-center gap-2 rounded-md border border-[#E8D8CA] bg-white px-4 py-3 text-xs font-semibold uppercase tracking-widest text-[#4A2F25]">
            Browse store <ShoppingBag className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <AuthModal open={open} onOpenChange={setOpen} defaultMode="signin" />
    </section>
  );
}

const CommercePages = {
  CartPage,
  CheckoutPage,
  DashboardPage,
  LoginPage,
};

export default CommercePages;
export { CommercePages };
