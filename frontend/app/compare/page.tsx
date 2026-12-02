"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { findProduct, productPath, collectionFor, type Product } from "@/lib/data/products";
import { PageTop } from "@/components/PageTop";
import { ProductImage } from "@/components/ProductImage";
import { ArrowLink } from "@/components/LinkButtons";
import { Icon } from "@/components/Icons";

export default function ComparePage() {
  const { t, l, name, compare, toggleCompare, addBuilder } = useApp();

  const selected = compare.map((id) => findProduct(id)).filter((p): p is Product => Boolean(p));
  const slots: (Product | null)[] = [...selected, ...Array(Math.max(0, 3 - selected.length)).fill(null)];

  const rows: { label: string; value: (p: Product) => string }[] = [
    { label: t("系列", "Collection"), value: (p) => l(collectionFor(p.category)) },
    { label: t("標示規格", "Named format"), value: (p) => p.format || "—" },
    {
      label: t("用途方向", "Intended setting"),
      value: (p) => (p.professional ? t("專業空間與專案", "Professional spaces & projects") : l(collectionFor(p.category))),
    },
    {
      label: t("物件形式", "Object form"),
      value: (p) =>
        p.kind === "set"
          ? t("儀式套組", "Ritual set")
          : p.kind === "professional"
            ? t("空間概念", "Spatial concept")
            : t("單件物件", "Individual object"),
    },
    {
      label: t("養護方向", "Care"),
      value: () => t("依照個別產品說明，保持乾燥。", "Keep dry. Follow product-specific guidance."),
    },
  ];

  return (
    <>
      <PageTop
        small="THE COMPARISON TABLE"
        title={t("看見不同，<br>找到適合。", "A considered<br><em>comparison.</em>")}
        desc={t(
          "並排閱讀物件的用途與已知規格。未提供的資訊以破折號表示。",
          "Read intended uses and known named formats side by side. Unprovided specifications are shown as a dash.",
        )}
      />
      <section className="section comparison-section">
        <div className="comparison-scroll">
          <div className="comparison-table">
            <div className="compare-row compare-head">
              <div className="compare-row-label">
                {String(selected.length).padStart(2, "0")} / 03
                <br />
                OBJECTS
              </div>
              {slots.map((p, i) =>
                p ? (
                  <div className="compare-object" key={p.id}>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={t(`從比較中移除 ${name(p)}`, `Remove ${name(p)} from comparison`)}
                      onClick={() => toggleCompare(p.id)}
                    >
                      <Icon id="close" />
                    </button>
                    <Link href={productPath(p)} className="compare-object-link">
                      <ProductImage p={p} />
                      <h2>{name(p)}</h2>
                    </Link>
                    <small>{p.sku}</small>
                  </div>
                ) : (
                  <div className="compare-placeholder" key={`empty-${i}`}>
                    <Icon id="plus" />
                    <p>{t("選擇一件物件", "Choose an object")}</p>
                    <ArrowLink href="/shop">{t("探索系列", "Browse collection")}</ArrowLink>
                  </div>
                ),
              )}
            </div>
            {rows.map((row) => (
              <div className="compare-row" key={row.label}>
                <div className="compare-row-label">{row.label}</div>
                {slots.map((p, i) => (
                  <div key={p ? p.id : `empty-${i}`}>{p ? row.value(p) : "—"}</div>
                ))}
              </div>
            ))}
            <div className="compare-row compare-bottom">
              <div />
              {slots.map((p, i) => (
                <div key={p ? p.id : `empty-${i}`}>
                  {p && (
                    <button type="button" className="button button-secondary" onClick={() => addBuilder(p.id)}>
                      <span>{t("加入儀式", "Add to ritual")}</span>
                      <Icon id="plus" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="micro-note">
          {t(
            "此表只呈現概念系列中明確提供的資訊。未公布售價、庫存、尺寸或效能。",
            "This table presents explicit concept information only. Prices, stock, dimensions and performance specifications are not yet published.",
          )}
        </p>
      </section>
    </>
  );
}
