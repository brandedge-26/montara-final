"use client";

import Link from "next/link";
import { useApp } from "@/lib/state/AppContext";
import { useSaved } from "@/lib/hooks/useSaved";
import { productPath, collectionFor, type Product } from "@/lib/data/products";
import { formatPrice } from "@/lib/commerce";
import { Icon } from "./Icons";
import { NicheArchitecture } from "./NicheArchitecture";
import { ProductImage } from "./ProductImage";

export function ProductCard({
  p,
  compact = false,
  builder = false,
}: {
  p: Product;
  compact?: boolean;
  builder?: boolean;
}) {
  const { compare, toggleCompare, addBag, addBuilder, t, name, l } = useApp();
  const { isSaved, toggle: toggleSaved } = useSaved(p, name(p));
  const isCompared = compare.includes(p.id);
  const collection = collectionFor(p.category);

  return (
    <article className={`object-card ${compact ? "compact" : ""}`} data-object={p.id} data-category={p.category}>
      <div className="object-visual">
        <NicheArchitecture />
        <Link href={productPath(p)} className="object-image">
          <ProductImage p={p} data-product-image={p.id} />
        </Link>
        <span className="object-code">{p.sku}</span>
        <button
          type="button"
          className={`icon-button save-object ${isSaved ? "selected" : ""}`}
          onClick={() => toggleSaved()}
          aria-label={t(`收藏 ${name(p)}`, `Save ${name(p)}`, `保存 ${name(p)}`, `저장 ${name(p)}`)}
          aria-pressed={isSaved}
        >
          <Icon id="heart" />
        </button>
        <div className="object-quick-actions">
          <button type="button" onClick={() => toggleCompare(p.id)} aria-pressed={isCompared}>
            <Icon id="compare" />
            <span>{t("比較", "Compare", "比較", "비교")}</span>
          </button>
          <button type="button" onClick={() => (builder ? addBuilder(p.id) : addBag(p.id))}>
            <Icon id="plus" />
            <span>
              {builder
                ? t("加入儀式", "Add to ritual", "リチュアルに追加", "리추얼에 추가")
                : p.professional
                  ? t("加入專案", "Add to brief", "企画に追加", "프로젝트에 추가")
                  : t("加入選擇", "Select object", "選択", "선택")}
            </span>
          </button>
        </div>
      </div>
      <div className="object-meta">
        <small>{l(collection)}</small>
        <Link href={productPath(p)} className="object-name">
          {name(p)}
        </Link>
        <div className="object-bottom">
          <span>{p.format || t("概念物件", "Concept object", "コンセプト", "콘셉트")}</span>
          <span>
            {typeof p.price === "number" ? (
              formatPrice(p.price)
            ) : (
              <>
                {t("系列預覽", "Collection preview", "プレビュー", "프리뷰")}
                <Icon id="arrow" />
              </>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  list,
  compact = false,
  builder = false,
}: {
  list: Product[];
  compact?: boolean;
  builder?: boolean;
}) {
  return (
    <>
      {list.map((p) => (
        <ProductCard key={p.id} p={p} compact={compact} builder={builder} />
      ))}
    </>
  );
}
