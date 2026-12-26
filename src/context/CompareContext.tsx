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
import { toast } from "sonner";
import type { Product } from "@/types/marketplace";

const STORAGE_KEY = "pixelmart_compare";

interface CompareContextValue {
  compareItems: Product[];
  toggleCompare: (product: Product) => void;
  removeCompare: (productId: string) => void;
  clearCompare: () => void;
  isComparing: (productId: string) => boolean;
}

const CompareContext = createContext<CompareContextValue | undefined>(undefined);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareItems, setCompareItems] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCompareItems(parsed);
        }
      }
    } catch {
      // Ignore malformed compare storage.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareItems));
    } catch {
      // Ignore storage quota errors.
    }
  }, [compareItems, hydrated]);

  const toggleCompare = useCallback(
    (product: Product) => {
      if (compareItems.some((p) => p._id === product._id)) {
        setCompareItems((prev) => prev.filter((p) => p._id !== product._id));
        toast.info("Removed from comparison.");
        return;
      }
      if (compareItems.length >= 3) {
        toast.error("You can compare up to 3 products at a time.");
        return;
      }
      setCompareItems((prev) =>
        prev.some((p) => p._id === product._id) || prev.length >= 3
          ? prev
          : [...prev, product],
      );
      toast.success("Added to comparison.");
    },
    [compareItems],
  );

  const removeCompare = useCallback((productId: string) => {
    setCompareItems((prev) => prev.filter((p) => p._id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareItems([]);
  }, []);

  const isComparing = useCallback(
    (productId: string) => compareItems.some((p) => p._id === productId),
    [compareItems],
  );

  const value = useMemo(
    () => ({ compareItems, toggleCompare, removeCompare, clearCompare, isComparing }),
    [compareItems, toggleCompare, removeCompare, clearCompare, isComparing],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}
