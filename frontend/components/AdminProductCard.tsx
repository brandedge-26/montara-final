"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { useWishlist } from "@/lib/state/WishlistContext";
import { collectionFor } from "@/lib/data/products";
import { formatPrice } from "@/lib/commerce";
import { adminProductName, resolveAdminProductImage, type AdminCatalogProduct } from "@/lib/adminCatalog";
import { Icon } from "./Icons";
import { NicheArchitecture } from "./NicheArchitecture";

export function AdminProductCard({
  p,
  compact = false,
  builder = false,
}: {
  p: AdminCatalogProduct;
  compact?: boolean;
  builder?: boolean;
}) {
  const { lang, t, l, addAdminBag, addBuilderAdmin, showToast } = useApp();
  const { user } = useAuth();
  const wishlist = useWishlist();
  const href = `/product/${p.slug}`;
  const isSaved = wishlist.isSaved(href);
  const collection = collectionFor(p.category);
  const outOfStock = p.stock <= 0;
  const displayName = adminProductName(p, lang);
  const commerceItem = { productHref: href, name: p.name, image: resolveAdminProductImage(p.image), price: formatPrice(p.price) };

  const toggleSave = () => {
    if (!user) {
      showToast(t("請先登入以收藏物件。", "Please sign in to save objects."));
      return;
    }
    wishlist.toggle(commerceItem).catch(() => {
      showToast(t("無法更新收藏，請再試一次。", "Couldn't update your saved objects. Please try again."));
    });
  };

  return (
    <article className={`object-card ${compact ? "compact" : ""}`} data-category={p.category}>
      <div className="object-visual">
        <NicheArchitecture />
        <Link href={href} className="object-image">
          <img src={resolveAdminProductImage(p.image)} alt={displayName} loading="lazy" decoding="async" />
        </Link>
        <span className="object-code">{p.sku}</span>
        <button
          type="button"
          className={`icon-button save-object ${isSaved ? "selected" : ""}`}
          onClick={toggleSave}
          aria-label={t(`收藏 ${displayName}`, `Save ${displayName}`)}
          aria-pressed={isSaved}
        >
          <Icon id="heart" />
        </button>
        <div className="object-quick-actions">
          <button
            type="button"
            disabled={outOfStock && !builder}
            onClick={() => (builder ? addBuilderAdmin(commerceItem) : addAdminBag(commerceItem))}
          >
            <Icon id="plus" />
            <span>
              {builder
                ? t("加入儀式", "Add to ritual")
                : outOfStock
                  ? t("缺貨", "Out of stock")
                  : t("加入選擇", "Select object")}
            </span>
          </button>
        </div>
      </div>
      <div className="object-meta">
        <small>
          {l(collection)}
          {p.featured !== "none" && (
            <span style={{ marginLeft: 8, color: "var(--montara-green, #225355)" }}>
              · {p.featured === "trending" ? t("熱門", "Trending") : t("新上架", "New")}
            </span>
          )}
        </small>
        <Link href={href} className="object-name">
          {displayName}
        </Link>
        <div className="object-bottom">
          <span>{p.format || t("新上架物件", "New arrival")}</span>
          <span>{formatPrice(p.price)}</span>
        </div>
      </div>
    </article>
  );
}
