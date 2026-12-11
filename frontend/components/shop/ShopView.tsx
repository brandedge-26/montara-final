"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/state/AppContext";
import { collections, collectionFor, collectionPath } from "@/lib/data/products";
import { fetchAdminProducts, type AdminCatalogProduct } from "@/lib/adminCatalog";
import { Icon } from "../Icons";
import { PageTop } from "../PageTop";
import { AdminProductCard } from "../AdminProductCard";
import { EmptyState } from "../EmptyState";

export type ShopSort = "curated" | "name";

// The shop only ever shows the admin-managed (API-backed) catalog — the old
// hardcoded concept catalog doesn't belong on a page meant to reflect what's
// actually in stock. Fetched once, unfiltered, and sliced client-side by
// category/search/sort so switching collections doesn't need a round trip.
export function ShopView({ category }: { category: string }) {
  const { t, l, compare } = useApp();
  const router = useRouter();

  // Avoid next/navigation's useSearchParams here: reading it during render
  // forces this whole view out of the static prerender (it requires a
  // Suspense fallback and ships client-only). Since the query string can
  // only ever come from the user's own browser anyway, read it once after
  // mount instead, so /shop and /collections/* stay statically prerendered.
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ShopSort>("curated");
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  useEffect(() => {
    // One-time read of the browser's URL on mount (and when the collection
    // route changes) — a legitimate external-system sync, not derived state.
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(params.get("q") || "");
    setSort((params.get("sort") as ShopSort) || "curated");
  }, [category]);

  const [allProducts, setAllProducts] = useState<AdminCatalogProduct[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetchAdminProducts().then((products) => {
      if (!cancelled) setAllProducts(products);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const inCategory = (p: AdminCatalogProduct, cat: string) =>
    cat === "all" ? true : cat === "gift" ? p.isGiftEdit : p.category === cat;

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = allProducts.filter(
      (p) => inCategory(p, category) && (!q || p.name.toLowerCase().includes(q)),
    );
    return filtered.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      return (a.featured !== "none" ? -1 : 0) - (b.featured !== "none" ? -1 : 0);
    });
  }, [allProducts, category, query, sort]);

  const filterGroups = [{ id: "all", zh: "所有系列", en: "All collections", ja: "すべて", ko: "전체" }, ...collections];

  const syncUrl = (next: { q?: string; sort?: ShopSort }) => {
    const params = new URLSearchParams();
    const merged = { q: query, sort, ...next };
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
          "身體護理、餐桌、蜂蜜、喜來芝、女士包袋與禮遇。探索 MONTARA 的完整生活系列。",
          "Explore care, home, the table, shilajit, honey, ladies bags and professional spaces.",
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
                <small>{allProducts.filter((p) => inCategory(p, c.id)).length}</small>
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
              {String(products.length).padStart(2, "0")} {t("款概念", "OBJECTS", "アイテム", "오브제")}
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
              </select>
            </label>
            <Link href="/compare" className="compare-link">
              <Icon id="compare" />
              {t("比較", "Compare")} <span>{compare.length}</span>
            </Link>
          </div>
          <div className="active-filters">
            {category !== "all" && <span>{l(collectionMeta)}</span>}
            {query && <span>&ldquo;{query}&rdquo;</span>}
          </div>
          <div className="object-grid shop-grid">
            {products.length ? (
              products.map((p) => <AdminProductCard key={p._id} p={p} />)
            ) : (
              <EmptyState
                heading={t("換個角度，再找找。", "A different view might help.")}
                body={t("試著調整系列或關鍵字。", "Try adjusting the collection or keyword.")}
                href="/shop"
                label={t("重設探索", "Reset your view")}
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
