import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import AuthModal from '@/components/AuthModal';
import { CartProvider } from '@/context/CartContext';
import Home from '@/pages/Home';
import ShopPage from '@/pages/ShopPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import { CartPage, CheckoutPage, DashboardPage, LoginPage } from '@/pages/CommercePages';

function AppShell() {
  const location = useLocation();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    const onOpenAuth = (event: Event) => {
      const detail = (event as CustomEvent<{ mode?: 'signin' | 'signup' }>).detail;
      setAuthMode(detail?.mode ?? 'signin');
      setAuthOpen(true);
    };
    window.addEventListener('nddn:auth-open', onOpenAuth as EventListener);
    return () => window.removeEventListener('nddn:auth-open', onOpenAuth as EventListener);
  }, []);

  const pageKey = useMemo(() => location.pathname, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#4A2F25]">
      <Header />
      <main className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={pageKey}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="min-h-[calc(100vh-0px)]"
          >
            <Suspense
              fallback={
                <div className="flex min-h-[60vh] items-center justify-center px-6 py-20 text-sm uppercase tracking-[0.24em] text-[#806A5D]">
                  Loading
                </div>
              }
            >
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ShopPage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} defaultMode={authMode} />
      <Toaster position="top-right" richColors closeButton toastOptions={{ style: { background: '#FFFFFF', color: '#4A2F25', border: '1px solid #E8D8CA' } }} />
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