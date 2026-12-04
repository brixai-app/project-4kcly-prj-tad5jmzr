import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Github, Instagram, Linkedin, Mail, Phone, Twitter } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function Footer({ className = '' }: { className?: string }) {
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const submitNewsletter = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      toast.success('You are on the list. Welcome to NDDN.');
      setEmail('');
    } finally {
      setLoading(false);
    }
  };

  const linkClass = 'text-sm text-[#806A5D] transition-colors hover:text-[#4A2F25]';
  const titleClass = 'text-xs font-semibold uppercase tracking-[0.22em] text-[#4A2F25]';

  return (
    <footer className={cn('border-t border-[#E8D8CA] bg-[#FFF8F0]', className)}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-8">
            <div className="max-w-xl space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#FF6F61]">NDDN Store</p>
              <h2 className="font-[Outfit] text-3xl font-light tracking-tight text-[#4A2F25] sm:text-4xl">
                Crafted fashion with warm texture, sharp tailoring, and joyful movement.
              </h2>
              <p className="max-w-lg text-sm leading-6 text-[#806A5D]">
                NDDN Store curates elevated essentials and statement pieces with a tactile, editorial point of view.
                Designed for fluid dressing, thoughtful details, and a storefront that feels as considered as the clothes.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div className="space-y-3">
                <p className={titleClass}>Customer Care</p>
                <div className="flex flex-col gap-2">
                  <Link to="/shop" className={linkClass}>Shop latest drop</Link>
                  <Link to="/account" className={linkClass}>My account</Link>
                  <Link to="/orders" className={linkClass}>Orders & returns</Link>
                  <Link to="/help" className={linkClass}>Size guide</Link>
                </div>
              </div>
              <div className="space-y-3">
                <p className={titleClass}>Shipping</p>
                <div className="flex flex-col gap-2">
                  <Link to="/shipping" className={linkClass}>Delivery information</Link>
                  <Link to="/returns" className={linkClass}>Return policy</Link>
                  <Link to="/privacy" className={linkClass}>Privacy policy</Link>
                  <Link to="/terms" className={linkClass}>Terms of service</Link>
                </div>
              </div>
              <div className="space-y-3">
                <p className={titleClass}>Social</p>
                <div className="flex flex-col gap-2">
                  <a href="https://instagram.com" target="_blank" rel="noreferrer" className={linkClass}>Instagram</a>
                  <a href="https://twitter.com" target="_blank" rel="noreferrer" className={linkClass}>Twitter</a>
                  <a href="https://linkedin.com" target="_blank" rel="noreferrer" className={linkClass}>LinkedIn</a>
                  <a href="https://github.com" target="_blank" rel="noreferrer" className={linkClass}>Github</a>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5 }}
              className="rounded-[24px] border border-[#E8D8CA] bg-white p-6 shadow-[0_18px_50px_rgba(74,47,37,0.06)]"
            >
              <p className={titleClass}>Newsletter</p>
              <p className="mt-3 text-sm leading-6 text-[#806A5D]">
                Get early access to new arrivals, editorial edits, and private offers.
              </p>
              <form onSubmit={submitNewsletter} className="mt-5 flex flex-col gap-3 sm:flex-row">
                <label className="sr-only" htmlFor="footer-email">Email address</label>
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="min-w-0 flex-1 rounded-md border border-[#E8D8CA] bg-[#FFF8F0] px-4 py-3 text-sm text-[#4A2F25] outline-none transition focus:border-[#FF6F61]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#FF6F61] px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#E9564A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Joining...' : 'Join'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </motion.div>

            <div className="rounded-[24px] border border-[#E8D8CA] bg-[#FFFFFF] p-6">
              <p className={titleClass}>Contact</p>
              <div className="mt-4 flex flex-col gap-3 text-sm text-[#806A5D]">
                <a href="mailto:hello@nddn.store" className="inline-flex items-center gap-3 transition hover:text-[#4A2F25]">
                  <Mail className="h-4 w-4 text-[#FF6F61]" /> hello@nddn.store
                </a>
                <a href="tel:+911234567890" className="inline-flex items-center gap-3 transition hover:text-[#4A2F25]">
                  <Phone className="h-4 w-4 text-[#FF6F61]" /> +91 12345 67890
                </a>
              </div>
              <div className="mt-5 flex items-center gap-3">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E8D8CA] text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]">
                  <Instagram className="h-4 w-4" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E8D8CA] text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]">
                  <Twitter className="h-4 w-4" />
                </a>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E8D8CA] text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]">
                  <Github className="h-4 w-4" />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E8D8CA] text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]">
                  <Linkedin className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#E8D8CA] pt-6 text-xs uppercase tracking-[0.22em] text-[#806A5D] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NDDN Store. All rights reserved.</p>
          <p>Warm cream canvases. Coral accents. Editorial motion.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;