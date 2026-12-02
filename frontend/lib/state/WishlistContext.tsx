"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";
import { useApp } from "./AppContext";
import { findProduct } from "../data/products";
import { commerceItem, type CommerceItem } from "../commerce";

interface WishlistContextValue {
  items: CommerceItem[];
  loading: boolean;
  isSaved: (href: string) => boolean;
  toggle: (item: CommerceItem) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { saved } = useApp();
  const [items, setItems] = useState<CommerceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const wasLoggedIn = useRef(false);

  useEffect(() => {
    if (!user) {
      // Clears the wishlist on logout — a legitimate response to an
      // external auth-state change, not state derivable from props alone.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems([]);
      wasLoggedIn.current = false;
      return;
    }

    let cancelled = false;
    setLoading(true);

    api
      .get<{ items: CommerceItem[] }>("/wishlist")
      .then(async (data) => {
        if (cancelled) return;
        let serverItems = data.items;

        // One-time merge on login: carry over anything saved locally as a
        // guest (AppContext's localStorage-backed `saved`) into the real
        // account wishlist, so signing in doesn't appear to lose saves.
        if (!wasLoggedIn.current && saved.length > 0) {
          const existingHrefs = new Set(serverItems.map((item) => item.productHref));
          const toMerge = saved
            .map((id) => findProduct(id))
            .filter((p): p is NonNullable<typeof p> => p != null && !existingHrefs.has(`/product/${p.slug}`));

          for (const p of toMerge) {
            const merged = await api
              .post<{ items: CommerceItem[] }>("/wishlist/toggle", commerceItem(p, p.en))
              .catch(() => null);
            if (merged) serverItems = merged.items;
          }
        }

        wasLoggedIn.current = true;
        if (!cancelled) setItems(serverItems);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const isSaved = useCallback((href: string) => items.some((item) => item.productHref === href), [items]);

  const toggle = useCallback(async (item: CommerceItem) => {
    const data = await api.post<{ items: CommerceItem[] }>("/wishlist/toggle", item);
    setItems(data.items);
  }, []);

  const value = useMemo<WishlistContextValue>(
    () => ({ items, loading, isSaved, toggle }),
    [items, loading, isSaved, toggle],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
