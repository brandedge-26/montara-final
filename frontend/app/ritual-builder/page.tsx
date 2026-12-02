"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useApp } from "@/lib/state/AppContext";
import { collections, collectionProducts, findProduct, type Product } from "@/lib/data/products";
import { fetchAdminProducts, type AdminCatalogProduct } from "@/lib/adminCatalog";
import { PageTop } from "@/components/PageTop";
import { ProductImage } from "@/components/ProductImage";
import { ProductGrid } from "@/components/ProductCard";
import { AdminProductCard } from "@/components/AdminProductCard";
import { Icon } from "@/components/Icons";

const BUILDER_COLLECTIONS = collections.filter((c) => c.id !== "professional");

export default function RitualBuilderPage() {
  const {
    t,
    l,
    name,
    builder,
    addBuilder,
    removeBuilder,
    builderAdmin,
    removeBuilderAdmin,
    saveRitual,
    addBag,
    addAdminBag,
    openOverlay,
    copyText,
  } = useApp();
  const [filter, setFilter] = useState("bath");
  const [ritualName, setRitualName] = useState("");

  // The admin-managed catalog is a separate, additive pool of products —
  // same fetch-by-category + static/DB dedupe pattern as ShopView.
  const [adminProducts, setAdminProducts] = useState<AdminCatalogProduct[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetchAdminProducts(filter).then((products) => {
      if (!cancelled) setAdminProducts(products);
    });
    return () => {
      cancelled = true;
    };
  }, [filter]);

  useEffect(() => {
    // One-time read of ?items= on mount, mirroring the original site's
    // deep-link support for sharing a ritual (see "share the selection"
    // below) — same "read the URL once after mount" pattern as ShopView.
    const params = new URLSearchParams(window.location.search);
    const items = params.get("items");
    if (!items) return;
    items
      .split(",")
      .map(Number)
      .filter((id) => {
        const p = findProduct(id);
        return p && !p.professional;
      })
      .forEach((id) => addBuilder(id));
    // Only ever meant to run once, against the URL present on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const builderProducts = builder.map((id) => findProduct(id)).filter((p): p is Product => Boolean(p));
  const adminSlugs = new Set(adminProducts.map((p) => p.slug));
  const libraryProducts = collectionProducts(filter).filter((p) => !p.professional && !adminSlugs.has(p.slug));
  const totalCount = builderProducts.length + builderAdmin.length;

  const addSelectionToBag = () => {
    if (!totalCount) return;
    builder.forEach((id) => addBag(id));
    builderAdmin.forEach((item) => addAdminBag(item));
    openOverlay("bag");
  };

  const shareRitual = () => {
    copyText(`${window.location.origin}/ritual-builder?items=${builder.join(",")}`);
  };

  return (
    <>
      <PageTop
        small="THE RITUAL WORKTABLE"
        title={t("把喜歡的片刻，<br>組合在一起。", "Compose your<br><em>own ritual.</em>")}
        desc={t(
          "選擇最多四件物件，為它們找到各自的位置。這是一份個人選擇，不代表包裝、折扣或訂單。",
          "Bring up to four considered objects together. A personal selection, with each object in its own role.",
        )}
      />
      <section className="builder-layout section">
        <div className="builder-stage">
          <div className="builder-stage-meta">
            <span>YOUR PERSONAL COMPOSITION</span>
            <span>
              <b>{totalCount}</b> / 04 OBJECTS
            </span>
          </div>
          <div className="builder-table">
            <div className="worktable-plane" />
            {totalCount ? (
              <>
                {builderProducts.map((p, i) => (
                  <div
                    key={p.id}
                    className="worktable-object"
                    style={{ "--object-index": i, "--object-count": totalCount } as CSSProperties}
                  >
                    <ProductImage p={p} />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={t(`移除 ${name(p)}`, `Remove ${name(p)}`)}
                      onClick={() => removeBuilder(p.id)}
                    >
                      <Icon id="close" />
                    </button>
                    <span>{name(p)}</span>
                  </div>
                ))}
                {builderAdmin.map((item, i) => (
                  <div
                    key={item.productHref}
                    className="worktable-object"
                    style={{ "--object-index": builderProducts.length + i, "--object-count": totalCount } as CSSProperties}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.name} />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={t(`移除 ${item.name}`, `Remove ${item.name}`)}
                      onClick={() => removeBuilderAdmin(item.productHref)}
                    >
                      <Icon id="close" />
                    </button>
                    <span>{item.name}</span>
                  </div>
                ))}
              </>
            ) : (
              <div className="worktable-empty">
                <span className="empty-orbit" />
                <p>{t("從一件物件開始。", "Begin with an element.")}</p>
                <span>{t("從右側選擇你喜歡的物件", "Choose an object from the collection")}</span>
              </div>
            )}
          </div>
          <div className="builder-name-field">
            <label htmlFor="ritual-name">{t("為你的儀式命名", "Give your ritual a name")}</label>
            <input
              id="ritual-name"
              maxLength={60}
              placeholder={t("例如：我的夜晚儀式", "e.g. My evening ritual")}
              value={ritualName}
              onChange={(e) => setRitualName(e.target.value)}
            />
          </div>
          <div className="builder-stage-actions">
            <button type="button" className="button" onClick={() => saveRitual(ritualName)}>
              {t("儲存我的儀式", "Keep my ritual")}
              <Icon id="heart" />
            </button>
            <button type="button" className="button button-secondary" onClick={addSelectionToBag}>
              {t("加入我的選擇", "Add the selection")}
              <Icon id="plus" />
            </button>
          </div>
          <button type="button" className="text-link builder-share" onClick={shareRitual}>
            {t("複製分享連結", "Copy a link to this ritual")}
            <Icon id="arrow" />
          </button>
          <p className="micro-note">
            {t("儲存於此瀏覽器。每件物件須依其用途使用。", "Saved in this browser. Use each object only for its intended purpose.")}
          </p>
        </div>
        <div className="builder-library">
          <h2>{t("尋找下一件物件。", "Find the next element.")}</h2>
          <div className="pill-tabs">
            {BUILDER_COLLECTIONS.map((c) => (
              <button key={c.id} type="button" className={filter === c.id ? "active" : ""} onClick={() => setFilter(c.id)}>
                {l(c)}
              </button>
            ))}
          </div>
          <div className="builder-grid">
            <ProductGrid list={libraryProducts} builder compact />
            {adminProducts.map((p) => (
              <AdminProductCard key={p._id} p={p} builder compact />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
