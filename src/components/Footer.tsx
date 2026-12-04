import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, MapPin, Phone, Instagram, Facebook, Twitter, Youtube, Globe2, Circle as Icon } from 'lucide-react';
import { toast } from 'sonner';

export function Footer() {
  const [email, setEmail] = useState('');
  const year = useMemo(() => new Date().getFullYear(), []);

  const submitNewsletter = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    if (!value || !value.includes('@')) {
      toast.error('Enter a valid email address.');
      return;
    }
    toast.success('You’re in. Watch your inbox for the next drop.');
    setEmail('');
  };

  return (
    <footer className="border-t border-[#D9CFC5] bg-[#FFF8F0] text-[#292626]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.1fr] lg:px-8">
        <div className="space-y-5 min-w-0">
          <div className="space-y-3">
            <p className="font-[Outfit] text-3xl font-light tracking-tight">NDDN Store</p>
            <p className="max-w-md text-sm leading-6 text-[#6F625D]">
              Editorial fashion with tactile surfaces, coral-led energy, and a quietly confident wardrobe built for the everyday runway.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-[#6F625D]">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Mumbai, India
            </span>
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4" />
              +91 00000 00000
            </span>
            <span className="inline-flex items-center gap-2">
              <Globe2 className="h-4 w-4" />
              Worldwide shipping
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#292626]">Customer Care</h3>
          <ul className="space-y-3 text-sm text-[#6F625D]">
            {['Shipping & Delivery', 'Returns & Exchanges', 'Size Guide', 'Contact Support'].map((item) => (
              <li key={item}>
                <a href="#" className="inline-flex items-center gap-2 transition-colors hover:text-[#E94F44]">
                  <ArrowRight className="h-4 w-4" />
                  <span>{item}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#292626]">Shipping</h3>
          <ul className="space-y-3 text-sm text-[#6F625D]">
            {['Express dispatch', 'Tracked delivery', 'Easy returns', 'Gift packaging'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E94F44]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#292626]">Newsletter</h3>
          <p className="mb-4 text-sm leading-6 text-[#6F625D]">
            Get first access to new drops, restocks, and studio notes.
          </p>
          <form onSubmit={submitNewsletter} className="space-y-3">
            <div className="flex items-center gap-2 border border-[#D9CFC5] bg-white px-4 py-3">
              <Mail className="h-4 w-4 shrink-0 text-[#6F625D]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full min-w-0 bg-transparent text-sm text-[#292626] outline-none placeholder:text-[#6F625D]"
              />
            </div>
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 bg-[#E94F44] px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition-colors hover:bg-[#C93E35]"
            >
              Subscribe
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>
        </div>
      </div>

      <div className="border-t border-[#D9CFC5]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 text-sm text-[#6F625D] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>© {year} NDDN Store. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {[
              { icon: Instagram, label: 'Instagram' },
              { icon: Facebook, label: 'Facebook' },
              { icon: Twitter, label: 'Twitter' },
              { icon: Youtube, label: 'YouTube' },
            ].map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="transition-colors hover:text-[#E94F44]"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;