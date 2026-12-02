"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { useWishlist } from "@/lib/state/WishlistContext";
import { collectionFor } from "@/lib/data/products";
import { formatPrice } from "@/lib/commerce";
import { resolveAdminProductImage, type AdminCatalogProduct } from "@/lib/adminCatalog";
import { Icon } from "./Icons";
import { NicheArchitecture } from "./NicheArchitecture";

export function AdminProductCard({ p }: { p: AdminCatalogProduct }) {
  const { t, l, addAdminBag, showToast } = useApp();
  const { user } = useAuth();
  const wishlist = useWishlist();
  const href = `/product/${p.slug}`;
  const isSaved = wishlist.isSaved(href);
  const collection = collectionFor(p.category);
  const outOfStock = p.stock <= 0;

  const toggleSave = () => {
    if (!user) {
      showToast(t("請先登入以收藏物件。", "Please sign in to save objects."));
      return;
    }
    wishlist.toggle({ productHref: href, name: p.name, image: resolveAdminProductImage(p.image), price: formatPrice(p.price) }).catch(() => {
      showToast(t("無法更新收藏，請再試一次。", "Couldn't update your saved objects. Please try again."));
    });
  };

  return (
    <article className="object-card" data-category={p.category}>
      <div className="object-visual">
        <NicheArchitecture />
        <Link href={href} className="object-image">
          <img src={resolveAdminProductImage(p.image)} alt={p.name} loading="lazy" decoding="async" />
        </Link>
        <span className="object-code">{p.sku}</span>
        <button
          type="button"
          className={`icon-button save-object ${isSaved ? "selected" : ""}`}
          onClick={toggleSave}
          aria-label={t(`收藏 ${p.name}`, `Save ${p.name}`)}
          aria-pressed={isSaved}
        >
          <Icon id="heart" />
        </button>
        <div className="object-quick-actions">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addAdminBag({ productHref: href, name: p.name, image: resolveAdminProductImage(p.image), price: formatPrice(p.price) })}
          >
            <Icon id="plus" />
            <span>{outOfStock ? t("缺貨", "Out of stock") : t("加入選擇", "Select object")}</span>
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
          {p.name}
        </Link>
        <div className="object-bottom">
          <span>{p.format || t("新上架物件", "New arrival")}</span>
          <span>{formatPrice(p.price)}</span>
        </div>
      </div>
    </article>
  );
}
