import { useEffect, useMemo, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { CartProvider } from '@/context/CartContext';
import { Home } from '@/pages/Home';
import { ShopPage } from '@/pages/ShopPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { AuthModal } from '@/components/AuthModal';

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const state = location.state as { openAuth?: boolean; openCart?: boolean; defaultMode?: 'signin' | 'signup' } | null;
    if (state?.openAuth) {
      setAuthOpen(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
    if (state?.openCart) {
      setCartOpen(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const authMode = useMemo(() => {
    const state = location.state as { defaultMode?: 'signin' | 'signup' } | null;
    return state?.defaultMode ?? 'signin';
  }, [location.state]);

  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#292626]">
      <Header />
      <main className="min-h-[calc(100vh-160px)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/products" element={<ShopPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/login" element={<Navigate to="/" replace state={{ openAuth: true, defaultMode: 'signin' }} />} />
          <Route path="/auth" element={<Navigate to="/" replace state={{ openAuth: true, defaultMode: 'signin' }} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} defaultMode={authMode} />
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </HashRouter>
  );
}

export default App;