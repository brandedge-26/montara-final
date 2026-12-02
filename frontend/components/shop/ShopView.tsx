"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { collections, collectionFor, collectionPath, collectionProducts } from "@/lib/data/products";
import { filterAndSortProducts, type ShopFormat, type ShopSort, type ShopWeight } from "@/lib/shop";
import { fetchAdminProducts, type AdminCatalogProduct } from "@/lib/adminCatalog";
import { Icon } from "../Icons";
import { PageTop } from "../PageTop";
import { ProductGrid } from "../ProductCard";
import { AdminProductCard } from "../AdminProductCard";
import { EmptyState } from "../EmptyState";

export function ShopView({ category }: { category: string }) {
  const { t, l, compare } = useApp();
  const router = useRouter();

  // Avoid next/navigation's useSearchParams here: reading it during render
  // forces this whole view out of the static prerender (it requires a
  // Suspense fallback and ships client-only). Since the query string can
  // only ever come from the user's own browser anyway, read it once after
  // mount instead, so /shop and /collections/* stay statically prerendered.
  const [format, setFormat] = useState<ShopFormat>("all");
  const [weight, setWeight] = useState<ShopWeight>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ShopSort>("curated");
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  useEffect(() => {
    // One-time read of the browser's URL on mount (and when the collection
    // route changes) — a legitimate external-system sync, not derived state.
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormat((params.get("format") as ShopFormat) || "all");
    setWeight((params.get("weight") as ShopWeight) || "all");
    setQuery(params.get("q") || "");
    setSort((params.get("sort") as ShopSort) || "curated");
  }, [category]);

  const rawList = useMemo(() => filterAndSortProducts(category, format, weight, query, sort), [category, format, weight, query, sort]);

  // The admin-managed catalog (backend) is a separate, additive pool of
  // products alongside the hardcoded one above — fetched client-side since
  // it can change at any time, unlike the statically-generated catalog.
  const [adminProducts, setAdminProducts] = useState<AdminCatalogProduct[]>([]);
  useEffect(() => {
    let cancelled = false;
    const backendCategory = category === "all" || category === "gift" ? undefined : category;
    fetchAdminProducts(backendCategory).then((products) => {
      if (cancelled) return;
      setAdminProducts(category === "gift" ? products.filter((p) => p.isGiftEdit) : products);
    });
    return () => {
      cancelled = true;
    };
  }, [category]);

  // Products migrated from the hardcoded catalog into the DB (see
  // backend/src/scripts/importStaticCatalog.js) reuse the exact same slug —
  // drop the hardcoded copy once a DB-backed one with that slug exists, so
  // admin edits/deletes actually show up instead of a stale duplicate card.
  const adminSlugs = useMemo(() => new Set(adminProducts.map((p) => p.slug)), [adminProducts]);
  const list = useMemo(() => rawList.filter((p) => !adminSlugs.has(p.slug)), [rawList, adminSlugs]);

  const filteredAdminProducts = (
    query.trim() ? adminProducts.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())) : adminProducts
  )
    .slice()
    .sort((a, b) => (a.featured !== "none" ? -1 : 0) - (b.featured !== "none" ? -1 : 0));

  const filterGroups = [{ id: "all", zh: "所有系列", en: "All collections", ja: "すべて", ko: "전체" }, ...collections];

  const syncUrl = (next: { format?: ShopFormat; weight?: ShopWeight; q?: string; sort?: ShopSort }) => {
    const params = new URLSearchParams();
    const merged = { format, weight, q: query, sort, ...next };
    if (merged.format && merged.format !== "all") params.set("format", merged.format);
    if (merged.weight && merged.weight !== "all") params.set("weight", merged.weight);
    if (merged.q) params.set("q", merged.q);
    if (merged.sort && merged.sort !== "curated") params.set("sort", merged.sort);
    const qs = params.toString();
    router.replace(collectionPath(category) + (qs ? "?" + qs : ""), { scroll: false });
  };

  const collectionMeta = category === "all" ? null : collectionFor(category);
  const heading =
    category === "all"
      ? t("美好的物件，<br>各有日常。", "A whole world.<br><em>Yours to discover.</em>")
      : l(collectionMeta) || t("礦物系列", "The collection");
  const desc =
    category === "all"
      ? t(
          "身體護理、餐桌、蜂蜜、喜來芝、女士包袋與禮遇。探索全系列 70 款物件與專業概念。",
          "Explore 70 collection entries across care, home, culinary, honey, shilajit, ladies bags and professional spaces.",
        )
      : l(collectionMeta?.lead);

  return (
    <>
      <PageTop small="THE COLLECTION" title={heading} desc={desc} />
      <section className="shop-layout section">
        <aside className={`shop-filters ${filtersExpanded ? "mobile-expanded" : ""}`}>
          <div className="filter-title">
            <h2>{t("探索方向", "Refine your view", "絞り込み", "필터")}</h2>
            <button
              type="button"
              onClick={() => {
                setFormat("all");
                setWeight("all");
                setQuery("");
                setSort("curated");
                router.replace("/shop");
              }}
            >
              {t("重設", "Reset", "リセット", "초기화")}
            </button>
          </div>
          <label className="field-label" htmlFor="shop-search">
            {t("搜尋物件", "Search objects", "アイテム検索", "오브제 검색")}
          </label>
          <div className="filter-search">
            <Icon id="search" />
            <input
              id="shop-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                syncUrl({ q: e.target.value });
              }}
              placeholder={t("名稱、用途或編號", "Name, purpose or SKU")}
            />
          </div>
          <fieldset>
            <legend>{t("系列", "Collection", "コレクション", "컬렉션")}</legend>
            {filterGroups.map((c) => (
              <label className="filter-choice" key={c.id}>
                <input
                  type="radio"
                  name="collection"
                  value={c.id}
                  checked={category === c.id}
                  onChange={() => router.replace(collectionPath(c.id))}
                />
                <span>{l(c)}</span>
                <small>{collectionProducts(c.id).length}</small>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>{t("物件形式", "Object format", "形式", "형태")}</legend>
            {(
              [
                ["all", t("所有形式", "Every form")],
                ["object", t("單件物件", "Single objects")],
                ["set", t("儀式套組", "Ritual sets")],
                ["professional", t("專業概念", "Professional")],
              ] as [ShopFormat, string][]
            ).map(([id, label]) => (
              <label className="filter-choice" key={id}>
                <input
                  type="radio"
                  name="format"
                  value={id}
                  checked={format === id}
                  onChange={() => {
                    setFormat(id);
                    syncUrl({ format: id });
                  }}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>{t("標示重量", "Named weight", "表示重量", "표기 중량")}</legend>
            {(
              [
                ["all", t("所有重量", "Any weight")],
                ["500", "500 g"],
                ["1000", "1 kg"],
                ["200", "200 g"],
              ] as [ShopWeight, string][]
            ).map(([id, label]) => (
              <label className="filter-choice" key={id}>
                <input
                  type="radio"
                  name="weight"
                  value={id}
                  checked={weight === id}
                  onChange={() => {
                    setWeight(id);
                    syncUrl({ weight: id });
                  }}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <div className="filter-help">
            <Icon id="spark" />
            <p dangerouslySetInnerHTML={{ __html: t("還沒找到方向？<br>讓礦物儀式引導你。", "Not sure where to begin?<br>Let your ritual guide you.") }} />
            <Link href="/ritual-finder">{t("尋找我的儀式", "Find my ritual")}</Link>
          </div>
        </aside>
        <div className="shop-content">
          <div className="shop-toolbar">
            <button className="mobile-filter-toggle" type="button" onClick={() => setFiltersExpanded((v) => !v)}>
              <Icon id="sliders" />
              {t("篩選", "Filters")}
            </button>
            <span id="shop-count">
              {String(list.length + filteredAdminProducts.length).padStart(2, "0")} {t("款概念", "OBJECTS", "アイテム", "오브제")}
            </span>
            <label>
              {t("排序", "Sort")}{" "}
              <select
                value={sort}
                onChange={(e) => {
                  const next = e.target.value as ShopSort;
                  setSort(next);
                  syncUrl({ sort: next });
                }}
              >
                <option value="curated">{t("系列順序", "Collection order")}</option>
                <option value="name">{t("英文名稱 A–Z", "Name A–Z")}</option>
                <option value="weight">{t("標示重量", "Named weight")}</option>
              </select>
            </label>
            <Link href="/compare" className="compare-link">
              <Icon id="compare" />
              {t("比較", "Compare")} <span>{compare.length}</span>
            </Link>
          </div>
          <div className="active-filters">
            {category !== "all" && <span>{l(collectionMeta)}</span>}
            {weight !== "all" && <span>{weight} g</span>}
            {query && <span>&ldquo;{query}&rdquo;</span>}
          </div>
          <div className="object-grid shop-grid">
            {list.length || filteredAdminProducts.length ? (
              <>
                <ProductGrid list={list} />
                {filteredAdminProducts.map((p) => (
                  <AdminProductCard key={p._id} p={p} />
                ))}
              </>
            ) : (
              <EmptyState
                heading={t("換個角度，再找找。", "A different view might help.")}
                body={t("試著調整系列、重量或關鍵字。", "Try adjusting the collection, weight or keyword.")}
                href="/shop"
                label={t("重設探索", "Reset your view")}
              />
            )}
          </div>
          <p className="catalog-note">
            {t(
              "現有包袋使用原網站產品照片；其餘為概念影像。正式規格、售價與庫存以品牌核准資料為準。",
              "Bag images reference Montara's current catalog; other new imagery is conceptual. Approved specifications, prices and stock will accompany the live store.",
            )}
          </p>
        </div>
      </section>
    </>
  );
}
