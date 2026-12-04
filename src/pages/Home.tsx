import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Leaf, Shirt, Tag, Truck } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/types';

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/products?featured=true&pageSize=8');
        const json = await res.json().catch(() => null);
        const data = (json?.data ?? json?.products ?? []) as Product[];
        if (active) setProducts(Array.isArray(data) ? data : []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const featured = useMemo(() => products.slice(0, 8), [products]);

  const bands = [
    { title: 'Tailored layers', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85', href: '/shop' },
    { title: 'Soft utility', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1400&q=85', href: '/shop?collection=utility' },
    { title: 'Warm neutrals', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1400&q=85', href: '/shop?collection=essentials' },
  ];

  return (
    <div className="bg-[#FFF8F0] text-[#292626]">
      <section className="relative overflow-hidden">
        <div className="grid min-h-[88vh] lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative flex items-end bg-[#0a0a0a] px-6 py-10 sm:px-10 lg:px-14">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85"
              alt="Editorial fashion lookbook"
              crossOrigin="anonymous"
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/70 via-black/25 to-transparent" />
            <div className="relative z-10 max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 bg-[#F4D35E] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-black">
                <Sparkles className="h-4 w-4" />
                New season drop
              </div>
              <h1 className="max-w-xl text-5xl font-light tracking-tight text-white sm:text-6xl lg:text-7xl">
                NDDN
                <span className="block">Store</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
                A tactile fashion storefront shaped by warm canvas tones, coral accents, and editorial silhouettes.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 bg-[#E94F44] px-5 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-black transition hover:bg-[#C93E35]"
                >
                  Explore Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 border border-white/30 bg-white/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  Shop Latest Drop
                </Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 bg-[#FFF8F0] px-6 py-8 sm:px-10 lg:px-12">
            <div className="grid gap-4">
              <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#E94F44] text-black">
                    <Shirt className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Editorial fit</p>
                    <p className="truncate text-lg font-medium">Layered essentials with a clean drape</p>
                  </div>
                </div>
              </div>
              <div className="rounded-[22px] border border-[#D9CFC5] bg-[#0a0a0a] p-5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#F4D35E] text-black">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">Fabric mood</p>
                    <p className="truncate text-lg font-medium">Breathable textures, soft structure, easy movement</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6F625D]">Fast delivery</p>
                  <p className="mt-1 text-lg font-medium">Ships with care across India</p>
                </div>
                <Truck className="h-6 w-6 shrink-0 text-[#E94F44]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#6F625D]">Featured drop</p>
            <h2 className="mt-2 text-2xl font-medium tracking-tight sm:text-3xl">Selected pieces</h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#292626]">
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {(loading ? Array.from({ length: 4 }) : featured).map((product, index) => (
            <motion.div
              key={(product as Product | undefined)?.id ?? `skeleton-${index}`}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
              className="min-w-[260px] max-w-[260px] flex-shrink-0"
            >
              {product ? <ProductCard product={product} /> : <div className="aspect-[3/4] rounded-[22px] border border-[#D9CFC5] bg-white" />}
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-3">
          {bands.map((band, index) => (
            <motion.div
              key={band.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="group overflow-hidden rounded-[22px] border border-[#D9CFC5] bg-white"
            >
              <Link to={band.href} className="block">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={band.image}
                    alt={band.title}
                    crossOrigin="anonymous"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <div className="inline-flex items-center gap-2 bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-black">
                      <Tag className="h-4 w-4" />
                      Collection
                    </div>
                    <h3 className="mt-3 text-2xl font-light tracking-tight text-white">{band.title}</h3>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[22px] border border-[#D9CFC5] bg-white p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#6F625D]">Craft manifesto</p>
            <h2 className="mt-3 text-3xl font-light tracking-tight sm:text-4xl">Built for tactile dressing and clean movement.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6F625D] sm:text-base">
              NDDN Store pairs editorial styling with practical construction: breathable layers, considered proportions, and a palette that stays warm, modern, and wearable.
            </p>
          </div>
          <div className="rounded-[22px] border border-[#D9CFC5] bg-[#0a0a0a] p-6 text-white sm:p-8">
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/60">Newsletter</p>
                <h3 className="mt-3 text-3xl font-light tracking-tight">Get first access to new arrivals and limited edits.</h3>
              </div>
              <Link
                to="/shop"
                className="inline-flex w-fit items-center gap-2 bg-[#F4D35E] px-5 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-black transition hover:opacity-90"
              >
                Join the list
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;