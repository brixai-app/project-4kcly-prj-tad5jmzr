import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Leaf, ShoppingBag, Shield, Truck, Star, Globe2, CreditCard, BarChart3, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import { useSession } from 'better-auth/react';

type SectionProps = { className?: string; products?: Product[]; title?: string; subtitle?: string };
const img1 = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85';
const img2 = 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85';
const img3 = 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85';
const img4 = 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80';

export function Hero({ className = '' }: SectionProps) {
  return <section className={cn('relative overflow-hidden bg-[#FFF8F0]', className)}><div className="mx-auto grid min-h-[88vh] max-w-7xl lg:grid-cols-2"><div className="relative flex items-end px-5 py-8 sm:px-8 lg:px-10"><img crossOrigin="anonymous" src={img1} alt="Editorial fashion lookbook" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-[#4A2F25]/35" /><div className="relative z-10 max-w-xl text-white"><p className="mb-4 inline-flex items-center gap-2 bg-white/15 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.35em] backdrop-blur-sm"><Sparkles className="h-4 w-4" /> New season drop</p><h1 className="max-w-[10ch] text-5xl font-light tracking-tight sm:text-6xl lg:text-7xl">Joyful tailoring for the everyday ritual.</h1><p className="mt-5 max-w-lg text-sm leading-7 text-white/85 sm:text-base">Warm cream canvases, coral accents, and tactile silhouettes shaped for movement, layering, and luminous ease.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/shop" className="inline-flex items-center gap-2 bg-[#FF6F61] px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-black transition hover:bg-[#E9564A]">Explore Collection <ArrowRight className="h-4 w-4" /></Link><Link to="/shop" className="inline-flex items-center gap-2 border border-white/30 bg-white/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-sm transition hover:bg-white/20">Shop Latest Drop</Link></div></div></div><div className="relative flex flex-col justify-between gap-6 px-5 py-8 sm:px-8 lg:px-10"><div className="grid gap-4 sm:grid-cols-2"><div className="rounded-[24px] bg-white p-4 shadow-[0_20px_60px_rgba(74,47,37,0.08)]"><img crossOrigin="anonymous" src={img2} alt="Fashion detail" className="aspect-[4/5] w-full rounded-[20px] object-cover" /></div><div className="rounded-[24px] bg-[#FAF6F1] p-4"><img crossOrigin="anonymous" src={img3} alt="Fashion detail" className="aspect-[4/5] w-full rounded-[20px] object-cover" /></div></div><div className="rounded-[24px] bg-white p-6 shadow-[0_20px_60px_rgba(74,47,37,0.08)]"><div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#806A5D]"><Leaf className="h-4 w-4 text-[#FF6F61]" /> Crafted in small runs</div><p className="mt-4 text-2xl font-light tracking-tight text-[#4A2F25]">A tactile wardrobe with sculpted drape, breathable layers, and refined color stories.</p></div><div className="absolute right-6 top-10 hidden rotate-6 rounded-full bg-[#FFE36E] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#4A2F25] shadow-sm lg:block">Sunny edit</div></div></div></section>;
}

export function TrendingDrop({ products = [], title = 'Trending Drop', subtitle = 'Offset silhouettes and high-contrast essentials.' }: SectionProps) {
  return <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#806A5D]">{subtitle}</p><h2 className="mt-2 text-3xl font-light tracking-tight text-[#4A2F25]">{title}</h2></div><Link to="/shop" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#4A2F25]">View all <ArrowRight className="h-4 w-4" /></Link></div><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{products.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} />)}</div></section>;
}

export function CategoryShowcase({ className = '' }: SectionProps) {
  const items = [{ label: 'Women', img: img2 }, { label: 'Men', img: img3 }, { label: 'Unisex', img: img4 }];
  return <section className={cn('mx-auto max-w-7xl px-5 py-4 sm:px-8 lg:px-10', className)}><div className="flex flex-wrap gap-3">{items.map((item) => <Link key={item.label} to="/shop" className="group flex min-w-0 flex-1 items-center gap-4 rounded-[24px] border border-[#E8D8CA] bg-white p-3 transition hover:-translate-y-1"><img crossOrigin="anonymous" src={item.img} alt={item.label} className="h-20 w-20 shrink-0 rounded-[18px] object-cover" /><div className="min-w-0"><p className="truncate text-[11px] font-semibold uppercase tracking-[0.3em] text-[#806A5D]">{item.label}</p><p className="mt-1 text-sm text-[#4A2F25]">Curated edits</p></div><ArrowRight className="ml-auto h-4 w-4 text-[#FF6F61] transition group-hover:translate-x-1" /></Link>)}</div></section>;
}

export function BrandManifesto({ className = '' }: SectionProps) {
  const points = [{ icon: Shield, text: 'Secure checkout and verified payments.' }, { icon: Truck, text: 'Fast dispatch with careful packaging.' }, { icon: Globe2, text: 'Designed for a global wardrobe.' }];
  return <section className={cn('mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10', className)}><div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"><div className="rounded-[24px] bg-[#4A2F25] p-8 text-white"><p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/70">Brand manifesto</p><h2 className="mt-4 max-w-xl text-4xl font-light tracking-tight">Fashion that feels handcrafted, joyful, and quietly bold.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-white/80">NDDN Store pairs editorial imagery with tactile surfaces, precise tailoring, and a warm palette that keeps every interaction human.</p></div><div className="rounded-[24px] border border-[#E8D8CA] bg-white p-6"><div className="flex flex-col gap-3">{points.map((point) => <div key={point.text} className="flex items-start gap-3 rounded-[18px] bg-[#FAF6F1] p-4"><point.icon className="mt-0.5 h-5 w-5 text-[#FF6F61]" /><p className="text-sm leading-6 text-[#4A2F25]">{point.text}</p></div>)}</div></div></div></section>;
}

export function Newsletter({ className = '' }: SectionProps) {
  return <section className={cn('mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10', className)}><div className="rounded-[24px] bg-[#FFF1EC] p-8"><div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#806A5D]">Newsletter</p><h2 className="mt-2 text-3xl font-light tracking-tight text-[#4A2F25]">Get first access to drops, edits, and private offers.</h2></div><form className="flex flex-col gap-3 sm:flex-row"><input type="email" placeholder="Email address" className="min-w-0 flex-1 rounded-[16px] border border-[#E8D8CA] bg-white px-4 py-3 text-sm text-[#4A2F25] outline-none placeholder:text-[#806A5D]" /><button type="submit" className="inline-flex items-center justify-center gap-2 bg-[#FF6F61] px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-black transition hover:bg-[#E9564A]">Subscribe <ArrowRight className="h-4 w-4" /></button></form></div></div></section>;
}

export function ProductGallery({ products = [] }: SectionProps) {
  return <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10"><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div></section>;
}

export function CartEditor({ className = '' }: SectionProps) {
  const { items, updateQuantity, removeItem } = useCart();
  return <div className={cn('flex flex-col gap-3', className)}>{items.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-[18px] border border-[#E8D8CA] bg-white p-3"><img crossOrigin="anonymous" src={item.imageUrl ?? img4} alt={item.name ?? 'Cart item'} className="h-16 w-16 rounded-[14px] object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#4A2F25]">{item.name ?? 'Item'}</p><p className="text-xs text-[#806A5D]">₹{item.price?.toLocaleString?.('en-IN') ?? item.price ?? 0}</p><div className="mt-2 flex items-center gap-2"><button onClick={() => updateQuantity?.(item.id, Math.max(1, (item.quantity ?? 1) - 1))} className="h-8 w-8 rounded-md border border-[#E8D8CA] text-[#4A2F25]"><span className="sr-only">Decrease</span><span>-</span></button><span className="min-w-8 text-center text-sm">{item.quantity ?? 1}</span><button onClick={() => updateQuantity?.(item.id, (item.quantity ?? 1) + 1)} className="h-8 w-8 rounded-md border border-[#E8D8CA] text-[#4A2F25]"><span className="sr-only">Increase</span><span>+</span></button></div></div><button onClick={() => removeItem?.(item.id)} className="text-[#806A5D]"><Trash2 className="h-4 w-4" /></button></div>)}</div>;
}

export function CheckoutPanel({ className = '' }: SectionProps) {
  const { items } = useCart();
  const subtotal = items.reduce((sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 1), 0);
  return <div className={cn('rounded-[24px] border border-[#E8D8CA] bg-white p-6', className)}><p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#806A5D]">Checkout</p><div className="mt-4 space-y-3 text-sm text-[#4A2F25]"><div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div><div className="flex justify-between"><span>Shipping</span><span>Calculated at checkout</span></div><div className="flex justify-between border-t border-[#E8D8CA] pt-3 font-semibold"><span>Total</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div></div><button className="mt-5 w-full bg-[#FF6F61] px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-black transition hover:bg-[#E9564A]">Proceed to payment</button></div>;
}

export function DashboardPanel({ className = '' }: SectionProps) {
  const session = useSession?.();
  const user = session?.data?.user ?? session?.user ?? null;
  return <div className={cn('rounded-[24px] bg-[#4A2F25] p-6 text-white', className)}><p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/70">Dashboard</p><h3 className="mt-3 text-2xl font-light tracking-tight">Welcome{user?.name ? `, ${user.name}` : ''}.</h3><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-[18px] bg-white/10 p-4"><BarChart3 className="h-5 w-5 text-[#FFE36E]" /><p className="mt-3 text-sm text-white/80">Orders</p></div><div className="rounded-[18px] bg-white/10 p-4"><CreditCard className="h-5 w-5 text-[#FFE36E]" /><p className="mt-3 text-sm text-white/80">Payments</p></div><div className="rounded-[18px] bg-white/10 p-4"><Star className="h-5 w-5 text-[#FFE36E]" /><p className="mt-3 text-sm text-white/80">Saved edits</p></div></div></div>;
}

const StorefrontParts = { Hero, TrendingDrop, CategoryShowcase, BrandManifesto, Newsletter, ProductGallery, CartEditor, CheckoutPanel, DashboardPanel };
export default StorefrontParts;
export { StorefrontParts };
