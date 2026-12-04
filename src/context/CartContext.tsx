import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product, ProductVariant } from '@/types';

type CartContextValue = {
  items: CartItem[];
  subtotal: number;
  total: number;
  currency: string;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, options?: { quantity?: number; size?: string; color?: string; variant?: ProductVariant | null }) => void;
  addToCart: CartContextValue['addItem'];
  removeItem: (itemId: string) => void;
  removeFromCart: CartContextValue['removeItem'];
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  checkoutClear: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = 'nddn-store-cart-v1';

const safeNumber = (value: unknown, fallback = 0) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);

const getVariantPrice = (product: Product, variant?: ProductVariant | null) =>
  safeNumber(variant?.price ?? product?.price ?? 0, 0);

const getItemKey = (productId: string, variantId?: string, size?: string, color?: string) =>
  [productId, variantId ?? '', size ?? '', color ?? ''].join('|');

const readStoredItems = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children?: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(readStoredItems());
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + safeNumber(item?.price ?? 0) * safeNumber(item?.quantity ?? 0, 1), 0),
    [items],
  );

  const currency = useMemo(() => items?.[0]?.currency ?? 'INR', [items]);
  const total = subtotal;

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItem = useCallback<CartContextValue['addItem']>((product, options = {}) => {
    if (!product?.id) return;
    const quantity = Math.max(1, Math.floor(options?.quantity ?? 1));
    const variant = options?.variant ?? null;
    const variantId = variant?.id ?? undefined;
    const size = options?.size ?? variant?.size ?? undefined;
    const color = options?.color ?? variant?.color ?? undefined;
    const key = getItemKey(product.id, variantId, size, color);
    const price = getVariantPrice(product, variant);
    const imageUrl = product?.images?.find((image) => image?.url)?.url ?? '';
    const name = product?.name ?? product?.title ?? 'Product';

    setItems((current) => {
      const existingIndex = current.findIndex((item) => getItemKey(item.productId, item.variantId, item.size, item.color) === key);
      if (existingIndex >= 0) {
        return current.map((item, index) =>
          index === existingIndex ? { ...item, quantity: Math.min((item?.quantity ?? 1) + quantity, item?.stock ?? Number.MAX_SAFE_INTEGER) } : item,
        );
      }
      const nextItem: CartItem = {
        id: crypto.randomUUID(),
        productId: product.id,
        name,
        slug: product?.slug,
        imageUrl,
        price,
        currency: product?.currency ?? 'INR',
        quantity,
        size,
        color,
        variantId,
        stock: variant?.stock ?? product?.stock,
      };
      return [...current, nextItem];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setItems((current) => current.filter((item) => item?.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    const nextQuantity = Math.max(1, Math.floor(quantity));
    setItems((current) =>
      current.map((item) =>
        item?.id === itemId ? { ...item, quantity: Math.min(nextQuantity, item?.stock ?? nextQuantity) } : item,
      ),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const checkoutClear = useCallback(() => {
    setItems([]);
    setIsOpen(false);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      subtotal,
      total,
      currency,
      isOpen,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      addToCart: addItem,
      removeItem,
      removeFromCart: removeItem,
      updateQuantity,
      clearCart,
      checkoutClear,
    }),
    [items, subtotal, total, currency, isOpen, openCart, closeCart, toggleCart, addItem, removeItem, updateQuantity, clearCart, checkoutClear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}

export default CartContext;
export { CartContext };
