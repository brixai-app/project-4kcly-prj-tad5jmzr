import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Search, ShoppingBag, User, ChevronDown, Heart } from 'lucide-react';
import { useSession } from 'better-auth/react';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { AuthModal } from '@/components/AuthModal';

export function Header({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { session } = useSession?.() ?? { session: null };
  const { items } = useCart?.() ?? { items: [] };
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [search, setSearch] = useState('');

  const itemCount = useMemo(() => items?.reduce((sum: number, item: any) => sum + (item?.quantity ?? 0), 0) ?? 0, [items]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const goSearch = () => {
    const q = search.trim();
    navigate(q ? `/shop?query=${encodeURIComponent(q)}` : '/shop');
  };

  const navItems = [
    { label: 'New In', to: '/shop?sort=newest' },
    { label: 'Women', to: '/shop?gender=women' },
    { label: 'Men', to: '/shop?gender=men' },
    { label: 'Accessories', to: '/shop?category=accessories' },
  ];

  return (
    <header className={cn('sticky top-0 z-50 border-b border-[#E8D8CA] bg-[#FFF8F0]/95 backdrop-blur-xl', className)}>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center border border-[#E8D8CA] bg-white text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61] lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link to="/" className="min-w-0 flex-1 lg:flex-none">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center border border-[#E8D8CA] bg-white text-[#FF6F61]">
              <Heart className="h-4 w-4 fill-current" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-['Outfit'] text-lg font-semibold tracking-[0.18em] text-[#4A2F25] uppercase">NDDN Store</p>
              <p className="truncate text-[11px] font-medium uppercase tracking-[0.28em] text-[#806A5D]">Joyful fashion edit</p>
            </div>
          </div>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="inline-flex items-center gap-1 border border-transparent px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4A2F25] transition hover:border-[#E8D8CA] hover:bg-white hover:text-[#FF6F61]"
            >
              <span>{item.label}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </Link>
          ))}
        </nav>

        <div className="hidden min-w-[220px] max-w-sm flex-1 items-center gap-2 md:flex">
          <div className="flex w-full items-center border border-[#E8D8CA] bg-white px-3 py-2">
            <Search className="h-4 w-4 text-[#806A5D]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && goSearch()}
              placeholder="Search collection"
              className="ml-2 w-full bg-transparent text-sm text-[#4A2F25] outline-none placeholder:text-[#806A5D]/70"
            />
          </div>
          <button
            type="button"
            onClick={goSearch}
            className="inline-flex h-11 items-center justify-center border border-[#FF6F61] bg-[#FF6F61] px-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-[#E9564A]"
          >
            Search
          </button>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="inline-flex h-11 items-center gap-2 border border-[#E8D8CA] bg-white px-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">{session?.user?.name ? session.user.name : 'Sign In'}</span>
          </button>

          <Link
            to="/wishlist"
            className="inline-flex h-11 w-11 items-center justify-center border border-[#E8D8CA] bg-white text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4" />
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex h-11 w-11 items-center justify-center border border-[#E8D8CA] bg-white text-[#4A2F25] transition hover:border-[#FF6F61] hover:text-[#FF6F61]"
            aria-label="Cart"
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center border border-[#FFF8F0] bg-[#FF6F61] px-1 text-[10px] font-bold text-black">
                {itemCount}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden border-t border-[#E8D8CA] bg-white lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6">
              <div className="flex items-center gap-2 border border-[#E8D8CA] bg-[#FFF8F0] px-3 py-2">
                <Search className="h-4 w-4 text-[#806A5D]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && goSearch()}
                  placeholder="Search collection"
                  className="w-full bg-transparent text-sm text-[#4A2F25] outline-none placeholder:text-[#806A5D]/70"
                />
              </div>
              <div className="flex flex-col gap-2.5">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex items-center justify-between border border-[#E8D8CA] bg-[#FFF8F0] px-3 py-3 text-sm font-medium text-[#4A2F25]"
                  >
                    <span className="min-w-0 truncate">{item.label}</span>
                    <ChevronDown className="h-4 w-4 rotate-[-90deg] text-[#806A5D]" />
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex h-11 items-center justify-center border border-[#FF6F61] bg-[#FF6F61] px-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-black"
              >
                {session?.user?.name ? 'Account' : 'Sign In'}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} defaultMode="signin" />
    </header>
  );
}

export default Header;