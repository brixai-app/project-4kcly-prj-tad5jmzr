import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '@/types';

type CartContextValue = {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, quantity?: number, selectedSize?: string | null, selectedColor?: string | null) => void;
  removeItem: (productId: string, selectedSize?: string | null, selectedColor?: string | null) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string | null, selectedColor?: string | null) => void;
  clearCart: () => void;
  subtotal: number;
  itemCount: number;
  selectedVariantCount: number;
  currency: string;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = 'nddn-cart-v1';

const safeNumber = (value: unknown, fallback = 0) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);

const getItemKey = (productId: string, selectedSize?: string | null, selectedColor?: string | null) =>
  `${productId}::${selectedSize ?? ''}::${selectedColor ?? ''}`;

const normalizeItems = (items: CartItem[]) =>
  items
    .filter((item) => !!item?.product?.id)
    .map((item) => ({
      ...item,
      quantity: Math.max(1, Math.floor(safeNumber(item?.quantity, 1))),
      selectedSize: item?.selectedSize ?? null,
      selectedColor: item?.selectedColor ?? null,
      product: item?.product,
    }));

export function CartProvider({ children }: { children?: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { items?: CartItem[] } | CartItem[];
      const nextItems = Array.isArray(parsed) ? parsed : parsed?.items ?? [];
      setItems(normalizeItems(nextItems));
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }));
    } catch {}
  }, [items]);

  const addItem = useCallback(
    (product: Product, quantity = 1, selectedSize: string | null = null, selectedColor: string | null = null) => {
      if (!product?.id) return;
      const safeQty = Math.max(1, Math.floor(safeNumber(quantity, 1)));
      const stock = Math.max(0, Math.floor(safeNumber(product?.stock, 0)));
      setItems((current) => {
        const key = getItemKey(product.id, selectedSize, selectedColor);
        const index = current.findIndex((item) => getItemKey(item?.productId, item?.selectedSize, item?.selectedColor) === key);
        if (index >= 0) {
          const next = [...current];
          const existing = next[index];
          const nextQty = Math.min(Math.max(1, safeQty + safeNumber(existing?.quantity, 1)), stock > 0 ? stock : safeQty + safeNumber(existing?.quantity, 1));
          next[index] = { ...existing, quantity: nextQty };
          return next;
        }
        const initialQty = stock > 0 ? Math.min(safeQty, stock) : safeQty;
        return [
          ...current,
          {
            productId: product.id,
            product,
            quantity: Math.max(1, initialQty),
            selectedSize,
            selectedColor,
          },
        ];
      });
      setIsOpen(true);
    },
    []
  );

  const removeItem = useCallback((productId: string, selectedSize: string | null = null, selectedColor: string | null = null) => {
    setItems((current) => current.filter((item) => getItemKey(item?.productId, item?.selectedSize, item?.selectedColor) !== getItemKey(productId, selectedSize, selectedColor)));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number, selectedSize: string | null = null, selectedColor: string | null = null) => {
    const nextQty = Math.max(1, Math.floor(safeNumber(quantity, 1)));
    setItems((current) =>
      current
        .map((item) => {
          if (getItemKey(item?.productId, item?.selectedSize, item?.selectedColor) !== getItemKey(productId, selectedSize, selectedColor)) return item;
          const stock = Math.max(0, Math.floor(safeNumber(item?.product?.stock, 0)));
          return { ...item, quantity: stock > 0 ? Math.min(nextQty, stock) : nextQty };
        })
        .filter((item) => safeNumber(item?.quantity, 0) > 0)
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + safeNumber(item?.product?.price, 0) * safeNumber(item?.quantity, 0), 0),
    [items]
  );

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + safeNumber(item?.quantity, 0), 0), [items]);
  const selectedVariantCount = useMemo(() => items.length, [items]);
  const currency = items?.[0]?.product?.currency ?? 'INR';

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      setIsOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      toggleCart: () => setIsOpen((open) => !open),
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      subtotal,
      itemCount,
      selectedVariantCount,
      currency,
    }),
    [items, isOpen, addItem, removeItem, updateQuantity, clearCart, subtotal, itemCount, selectedVariantCount, currency]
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
