import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, Package, RefreshCw, Shield, ShoppingBag, User, XCircle } from 'lucide-react';
import { useSession, authClient } from '@/lib/auth-client';
import type { Order } from '@/types';

export function DashboardPage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const email = session?.user?.email ?? '';
    if (!email) {
      setOrders([]);
      return;
    }
    let active = true;
    setLoading(true);
    authClient
      .fetch('/api/orders')
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        const data = (json?.data ?? json ?? []) as Order[];
        const filtered = Array.isArray(data) ? data.filter((o) => (o?.email ?? '').toLowerCase() === email.toLowerCase()) : [];
        if (active) setOrders(filtered);
      })
      .catch(() => active && setOrders([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [session?.user?.email]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => (o?.status ?? 'pending') === 'pending').length;
    const fulfilled = orders.filter((o) => (o?.status ?? '') === 'fulfilled').length;
    return { total, pending, fulfilled };
  }, [orders]);

  if (status === 'loading') {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[#6F625D]">Loading your dashboard…</div>;
  }

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-8 md:p-12">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">
            <Shield className="h-4 w-4" />
            Account access
          </div>
          <h1 className="mt-4 font-['Outfit'] text-4xl font-light tracking-tight text-[#292626] md:text-6xl">Sign in to view your orders</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#6F625D]">
            Your order history, delivery status, and account activity live here once you’re signed in.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="inline-flex items-center gap-2 rounded-md bg-[#E94F44] px-5 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#C93E35]">
              Explore collection <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/cart" className="inline-flex items-center gap-2 rounded-md border border-[#D9CFC5] bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#292626] transition hover:border-[#292626]">
              <ShoppingBag className="h-4 w-4" />
              View cart
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[22px] border border-[#D9CFC5] bg-white p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">
                <User className="h-4 w-4" />
                Profile
              </div>
              <h1 className="mt-3 font-['Outfit'] text-3xl font-light tracking-tight text-[#292626] md:text-5xl">
                {session?.user?.name ?? 'Your dashboard'}
              </h1>
              <p className="mt-3 text-sm text-[#6F625D]">{session?.user?.email ?? 'No email available'}</p>
            </div>
            <div className="rounded-md border border-[#D9CFC5] px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6F625D]">Member since</div>
              <div className="mt-1 text-sm font-medium text-[#292626]">{session?.user?.createdAt ? new Date(session.user.createdAt).toLocaleDateString() : 'Recently joined'}</div>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Orders', value: stats.total, icon: Package },
              { label: 'Pending', value: stats.pending, icon: Clock },
              { label: 'Fulfilled', value: stats.fulfilled, icon: CheckCircle2 },
            ].map((item) => (
              <div key={item.label} className="rounded-[18px] border border-[#D9CFC5] bg-[#FFF8F0] p-4">
                <item.icon className="h-4 w-4 text-[#E94F44]" />
                <div className="mt-3 text-2xl font-semibold text-[#292626]">{item.value}</div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#6F625D]">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[22px] border border-[#D9CFC5] bg-white p-6 md:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Order history</div>
              <h2 className="mt-2 font-['Outfit'] text-2xl font-light tracking-tight text-[#292626]">Live status updates</h2>
            </div>
            <button onClick={() => setExpandedId(null)} className="inline-flex items-center gap-2 rounded-md border border-[#D9CFC5] px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#292626] transition hover:border-[#292626]">
              <RefreshCw className="h-4 w-4" />
              Collapse
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {loading ? (
              <div className="rounded-[18px] border border-[#D9CFC5] p-5 text-sm text-[#6F625D]">Loading orders…</div>
            ) : orders.length === 0 ? (
              <div className="rounded-[18px] border border-dashed border-[#D9CFC5] p-5">
                <p className="text-sm text-[#6F625D]">No orders yet. Your first purchase will appear here.</p>
                <Link to="/shop" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#E94F44]">
                  Start shopping <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const open = expandedId === order.id;
                const status = order.status ?? 'pending';
                const StatusIcon = status === 'fulfilled' ? CheckCircle2 : status === 'cancelled' ? XCircle : Clock;
                return (
                  <motion.button
                    key={order.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    onClick={() => setExpandedId(open ? null : order.id)}
                    className="w-full rounded-[18px] border border-[#D9CFC5] bg-[#FFF8F0] p-4 text-left transition hover:border-[#292626]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-medium text-[#292626]">
                          <StatusIcon className="h-4 w-4 text-[#E94F44]" />
                          Order #{order.id.slice(-6)}
                        </div>
                        <div className="mt-1 text-xs uppercase tracking-[0.2em] text-[#6F625D]">{new Date(order.createdAt ?? Date.now()).toLocaleDateString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-[#292626]">₹{order.total?.toLocaleString?.() ?? order.total}</div>
                        <div className="mt-1 text-xs uppercase tracking-[0.2em] text-[#6F625D]">{status}</div>
                      </div>
                    </div>
                    {open && (
                      <div className="mt-4 border-t border-[#D9CFC5] pt-4">
                        <div className="space-y-2 text-sm text-[#6F625D]">
                          {order.items?.map((item) => (
                            <div key={`${order.id}-${item.productId}`} className="flex items-center justify-between gap-3">
                              <span className="min-w-0 truncate">{item.name}</span>
                              <span className="shrink-0">x{item.quantity}</span>
                            </div>
                          )) ?? null}
                        </div>
                      </div>
                    )}
                  </motion.button>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;