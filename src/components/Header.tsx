import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X, ChevronDown } from 'lucide-react';
import { useSession, signOut, authClient } from '@/lib/auth-client';
import { useCart } from '@/context/CartContext';
import AuthModal from '@/components/AuthModal';
import CartDrawer from '@/components/CartDrawer';
import { cn } from '@/lib/utils';

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: session } = useSession();
  const { items } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');

  const cartCount = useMemo(
    () => items?.reduce((sum, item) => sum + (item?.quantity ?? 0), 0) ?? 0,
    [items],
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: '/shop', label: 'Shop' },
    { to: '/shop?category=New', label: 'New In' },
    { to: '/shop?category=Women', label: 'Women' },
    { to: '/shop?category=Men', label: 'Men' },
  ];

  const handleSearch = () => {
    const value = query.trim();
    navigate(value ? `/shop?search=${encodeURIComponent(value)}` : '/shop');
    setMobileOpen(false);
  };

  const handleAuth = async () => {
    if (session?.user) {
      await signOut(authClient);
      return;
    }
    setAuthOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#D9CFC5] bg-[#FFF8F0]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D9CFC5] bg-white text-[#292626] lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="min-w-0 flex-1 lg:flex-none">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#E94F44] text-sm font-semibold tracking-[0.2em] text-black">
                N
              </span>
              <div className="min-w-0">
                <div className="truncate font-['Outfit'] text-lg font-semibold tracking-tight text-[#292626]">
                  NDDN Store
                </div>
                <div className="truncate text-[11px] uppercase tracking-[0.28em] text-[#6F625D]">
                  Editorial fashion
                </div>
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#292626] transition-colors hover:bg-white hover:text-[#E94F44]',
                  location.pathname + location.search === link.to ? 'bg-white' : '',
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center rounded-md border border-[#D9CFC5] bg-white px-3 py-2 md:flex">
              <Search className="mr-2 h-4 w-4 text-[#6F625D]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search collection"
                className="w-40 bg-transparent text-sm text-[#292626] outline-none placeholder:text-[#6F625D]"
              />
            </div>

            <button
              type="button"
              onClick={handleSearch}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D9CFC5] bg-white text-[#292626] md:hidden"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleAuth}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-[#D9CFC5] bg-white px-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#292626] transition-colors hover:border-[#E94F44] hover:text-[#E94F44]"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">{session?.user ? 'Account' : 'Sign in'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex h-11 items-center gap-2 rounded-md bg-[#E94F44] px-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition-colors hover:bg-[#C93E35]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 ? (
                <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#292626]">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="border-t border-[#D9CFC5] bg-white lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6">
              <div className="flex items-center gap-2 rounded-md border border-[#D9CFC5] bg-[#FFF8F0] px-3 py-2">
                <Search className="h-4 w-4 text-[#6F625D]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search collection"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#292626] outline-none placeholder:text-[#6F625D]"
                />
              </div>
              <div className="flex flex-col gap-2.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="flex items-center justify-between rounded-md border border-[#D9CFC5] bg-[#FFF8F0] px-3 py-3 text-sm font-semibold text-[#292626]"
                  >
                    <span className="min-w-0 truncate">{link.label}</span>
                    <ChevronDown className="h-4 w-4 -rotate-90 text-[#6F625D]" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
}

export default Header;