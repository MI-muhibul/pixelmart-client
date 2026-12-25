"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { Product } from "@/types/marketplace";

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

  const toggleCompare = useCallback((product: Product) => {
    setCompareItems((prev) => {
      if (prev.some((p) => p._id === product._id)) {
        toast.info("Removed from comparison.");
        return prev.filter((p) => p._id !== product._id);
      }
      if (prev.length >= 3) {
        toast.error("You can compare up to 3 products at a time.");
        return prev;
      }
      toast.success("Added to comparison.");
      return [...prev, product];
    });
  }, []);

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
