'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CartItem } from '../../checkout/types/checkout.types';

const CART_STORAGE_KEY = 'amias_shopping_cart';

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem, openAfter?: boolean) => void;
  updateQuantity: (index: number, nextQuantity: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function isSameCartLine(a: CartItem, b: CartItem): boolean {
  return (
    (a.productId || '') === (b.productId || '') &&
    a.sizeId === b.sizeId &&
    Boolean(a.isCustomDtf) === Boolean(b.isCustomDtf) &&
    (a.cutId || '') === (b.cutId || '') &&
    (a.zoneId || '') === (b.zoneId || '') &&
    (a.colorId || '') === (b.colorId || '') &&
    (a.customArtUrl || '') === (b.customArtUrl || '') &&
    a.productName === b.productName
  );
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore malformed stored cart
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((incoming: CartItem, openAfter = true) => {
    const qtyToAdd = Math.max(1, Math.min(500, Math.trunc(incoming.quantity || 1)));
    setItems((prev) => {
      const idx = prev.findIndex((existing) => isSameCartLine(existing, incoming));
      if (idx === -1) {
        return [...prev, { ...incoming, quantity: qtyToAdd }];
      }
      return prev.map((existing, i) =>
        i === idx
          ? { ...existing, quantity: Math.min(500, existing.quantity + qtyToAdd) }
          : existing,
      );
    });
    if (openAfter) setIsDrawerOpen(true);
  }, []);

  const updateQuantity = useCallback((index: number, nextQuantity: number) => {
    setItems((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((_, i) => i !== index);
      }
      const clamped = Math.min(500, Math.trunc(nextQuantity));
      return prev.map((item, i) => (i === index ? { ...item, quantity: clamped } : item));
    });
  }, []);

  const removeItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        hydrated,
        totalItems,
        subtotal,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart debe utilizarse dentro de CartProvider');
  }
  return ctx;
}
