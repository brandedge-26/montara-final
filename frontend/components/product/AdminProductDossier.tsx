"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useAuth } from "@/lib/state/AuthContext";
import { useWishlist } from "@/lib/state/WishlistContext";
import { collectionFor, collectionPath } from "@/lib/data/products";
import { formatPrice } from "@/lib/commerce";
import { adminProductName, fetchAdminProducts, resolveAdminProductImage, type AdminCatalogProduct } from "@/lib/adminCatalog";
import { Icon } from "../Icons";
import { ReviewsSection } from "../reviews/ReviewsSection";
import { AdminProductCard } from "../AdminProductCard";

export function AdminProductDossier({ product }: { product: AdminCatalogProduct }) {
  const p = product;
  const { lang, t, l, addAdminBag, showToast } = useApp();
  const { user } = useAuth();
  const wishlist = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [companions, setCompanions] = useState<AdminCatalogProduct[]>([]);

  const href = `/product/${p.slug}`;
  const isSaved = wishlist.isSaved(href);
  const c = collectionFor(p.category);
  const outOfStock = p.stock <= 0;
  const gallery = [p.image, ...p.images];
  const displayName = adminProductName(p, lang);

  // Reset the selected gallery image when navigating to a different
  // product, following React's "adjust state during render" recipe
  // instead of an effect.
  const [activeImage, setActiveImage] = useState(p.image);
  const [trackedId, setTrackedId] = useState(p._id);
  if (p._id !== trackedId) {
    setTrackedId(p._id);
    setActiveImage(p.image);
  }

  useEffect(() => {
    let cancelled = false;
    fetchAdminProducts(p.category).then((products) => {
      if (!cancelled) setCompanions(products.filter((x) => x._id !== p._id).slice(0, 4));
    });
    return () => {
      cancelled = true;
    };
  }, [p.category, p._id]);

  const toggleSave = () => {
    if (!user) {
      showToast(t("請先登入以收藏物件。", "Please sign in to save objects."));
      return;
    }
    wishlist
      .toggle({ productHref: href, name: p.name, image: resolveAdminProductImage(p.image), price: formatPrice(p.price) })
      .catch(() => showToast(t("無法更新收藏，請再試一次。", "Couldn't update your saved objects. Please try again.")));
  };

  return (
    <>
      <section className="product-dossier" data-category={p.category}>
        <div className="dossier-breadcrumb">
          <Link href={collectionPath(p.category)} className="back-link">
            {t("回到系列", "Back to collection")}
          </Link>
          <Icon id="arrow" />
          <span>{l(c)}</span>
          <span>/</span>
          <span>{p.sku}</span>
        </div>
        <div className="dossier-grid">
          <div className="dossier-visual">
            <div className="dossier-image" id="dossier-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="product-main-image" src={resolveAdminProductImage(activeImage)} alt={displayName} />
            </div>
            {gallery.length > 1 && (
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                {gallery.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    style={{
                      padding: 0,
                      border: activeImage === img ? "2px solid var(--ink, #373737)" : "1px solid #e3e3e3",
                      borderRadius: 4,
                      overflow: "hidden",
                      width: 56,
                      height: 56,
                      cursor: "pointer",
                    }}
                    aria-label={`View image ${i + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveAdminProductImage(img)}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="dossier-copy">
            <p className="eyebrow">
              {l(c).toUpperCase()} / MONTARA OBJECT
              {p.featured !== "none" && (
                <span style={{ marginLeft: 10 }}>
                  · {p.featured === "trending" ? t("熱門", "TRENDING") : t("新上架", "NEW ARRIVAL")}
                </span>
              )}
            </p>
            <h1>{displayName}</h1>
            <p style={{ fontFamily: "var(--serif)", fontSize: 28, margin: "6px 0 18px", color: "var(--ink)" }}>
              {formatPrice(p.price)}
            </p>
            {p.description && <p className="dossier-description">{p.description}</p>}
            <div className="object-status">
              <span className="status-dot" />
              {outOfStock ? t("目前缺貨", "Currently out of stock") : t("新上架物件", "Newly added object")}
            </div>
            <dl className="dossier-facts">
              <dt>{t("系列", "Collection")}</dt>
              <dd>{l(c)}</dd>
              <dt>{t("標示形式", "Named format")}</dt>
              <dd>{p.format || t("系列物件", "Collection object")}</dd>
              <dt>{t("定價", "Pricing")}</dt>
              <dd>{formatPrice(p.price)}</dd>
            </dl>
            <div className="dossier-add">
              <div className="quantity">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                  <Icon id="minus" />
                </button>
                <output>{quantity}</output>
                <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))}>
                  <Icon id="plus" />
                </button>
              </div>
              <button
                type="button"
                className="button"
                disabled={outOfStock}
                onClick={() =>
                  addAdminBag(
                    { productHref: href, name: p.name, image: resolveAdminProductImage(p.image), price: formatPrice(p.price) },
                    quantity,
                  )
                }
              >
                <span>{outOfStock ? t("缺貨中", "Out of stock") : t("加入我的選擇", "Add to my selection")}</span>
                <Icon id="plus" />
              </button>
            </div>
            <div className="dossier-actions">
              <button type="button" aria-pressed={isSaved} onClick={toggleSave}>
                <Icon id="heart" />
                {t("收藏物件", "Save object")}
              </button>
            </div>
          </div>
        </div>
      </section>
      <ReviewsSection productHref={href} />
      {companions.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">MORE FROM THIS COLLECTION</p>
              <h2>{t("繼續你的探索。", "Continue exploring.")}</h2>
            </div>
          </div>
          <div className="object-grid">
            {companions.map((item) => (
              <AdminProductCard key={item._id} p={item} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
