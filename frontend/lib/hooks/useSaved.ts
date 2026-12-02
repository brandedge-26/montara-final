"use client";

import { useAuth } from "../state/AuthContext";
import { useApp } from "../state/AppContext";
import { useWishlist } from "../state/WishlistContext";
import { ApiRequestError } from "../api";
import { productPath, type Product } from "../data/products";
import { commerceItem } from "../commerce";

// Saving an object works for guests too (local-only, AppContext/localStorage,
// same as before accounts existed) but is backed by the real wishlist API
// once someone is signed in — see WishlistContext for the one-time
// guest -> account merge that runs right after login.
export function useSaved(p: Product, displayName: string) {
  const { user } = useAuth();
  const { saved, toggleSaved, showToast, t } = useApp();
  const wishlist = useWishlist();
  const href = productPath(p);

  if (user) {
    return {
      isSaved: wishlist.isSaved(href),
      toggle: () => {
        wishlist.toggle(commerceItem(p, displayName)).catch((err) => {
          showToast(
            err instanceof ApiRequestError
              ? err.message
              : t("無法更新收藏，請再試一次。", "Couldn't update your saved objects. Please try again."),
          );
        });
      },
    };
  }

  return {
    isSaved: saved.includes(p.id),
    toggle: () => toggleSaved(p.id),
  };
}
