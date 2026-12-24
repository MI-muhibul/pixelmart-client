"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/types/marketplace";

export interface CartItem {
  productId: string;
  name: string;
  category: string;
  thumbnail: string;
  price: number;
  discountPrice?: number | null;
  sellerName: string;
  fileType: string;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  finalAmount: number;
  addItem: (product: Product) => boolean;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  hasItem: (productId: string) => boolean;
}

const STORAGE_KEY = "pixelmart_cart_v1";
const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore malformed cart storage.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors.
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (product: Product): boolean => {
      if (items.some((item) => item.productId === product._id)) {
        return false;
      }
      setItems((prev) => [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          category: product.category,
          thumbnail: product.thumbnail,
          price: product.price,
          discountPrice: product.discountPrice ?? null,
          sellerName: product.sellerName,
          fileType: product.fileType,
        },
      ]);
      return true;
    },
    [items],
  );

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const hasItem = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items],
  );

  const totals = useMemo(() => {
    let subtotal = 0;
    let finalAmount = 0;
    for (const item of items) {
      subtotal += item.price;
      const effective =
        item.discountPrice !== null &&
        item.discountPrice !== undefined &&
        item.discountPrice < item.price
          ? item.discountPrice
          : item.price;
      finalAmount += effective;
    }
    return {
      subtotal: Number(subtotal.toFixed(2)),
      discountTotal: Number((subtotal - finalAmount).toFixed(2)),
      finalAmount: Number(finalAmount.toFixed(2)),
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.length,
      ...totals,
      addItem,
      removeItem,
      clearCart,
      hasItem,
    }),
    [items, totals, addItem, removeItem, clearCart, hasItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
