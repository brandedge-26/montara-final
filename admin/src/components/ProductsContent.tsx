"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import Pagination from "./Pagination";
import ConfirmDialog from "./ConfirmDialog";
import EditProductModal from "./EditProductModal";
import { usePageHeader } from "./PageHeaderContext";
import { api, ApiRequestError } from "@/lib/api";
import {
  PRODUCT_CATEGORIES,
  CATEGORY_LABELS,
  FEATURED_LABELS,
  resolveProductImage,
  formatNTD,
  type AdminProduct,
  type ProductCategory,
} from "@/lib/products";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

const PAGE_SIZE = 8;

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 transition-transform duration-200 group-hover:rotate-180">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

type CategoryFilter = ProductCategory | "all";

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All categories" },
  ...PRODUCT_CATEGORIES.map((cat) => ({ value: cat, label: CATEGORY_LABELS[cat] })),
];

function StatusPill({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        active
          ? "bg-green-50 text-green-700 dark:bg-green-400/10 dark:text-green-400"
          : "bg-charcoal/5 text-charcoal/60 dark:bg-ivory/5 dark:text-ivory/60"
      }`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${active ? "bg-green-600 dark:bg-green-400" : "bg-charcoal/40 dark:bg-ivory/40"}`} />
      {active ? "Active" : "Hidden"}
    </span>
  );
}

function FeaturedBadge({ featured }: { featured: AdminProduct["featured"] }) {
  if (featured === "none") return null;
  return (
    <span className="inline-flex items-center rounded-full bg-[#225355]/10 px-2.5 py-1 text-xs font-medium text-[#225355] dark:bg-[#4FB3AB]/10 dark:text-[#4FB3AB]">
      {FEATURED_LABELS[featured]}
    </span>
  );
}

export default function ProductsContent() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<AdminProduct | null>(null);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ products: AdminProduct[] }>("/admin/products")
      .then((data) => {
        if (!cancelled) setProducts(data.products);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiRequestError ? err.message : "Couldn't load products. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = products.filter((product) => {
    if (categoryFilter !== "all" && product.category !== categoryFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return product.name.toLowerCase().includes(q) || product.sku.toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 when the filters change, or clamp down if the result
  // set shrank below the current page — adjusted during render, not in an
  // effect, per React's "adjusting state when a prop changes" pattern.
  const filterKey = `${query}|${categoryFilter}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setPage(1);
  } else if (page > totalPages) {
    setPage(totalPages);
  }

  function goToPage(next: number) {
    setPage(Math.min(Math.max(next, 1), totalPages));
  }

  function openEditModal(product: AdminProduct) {
    setEditingProduct(product);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingProduct(null);
  }

  async function handleSaveEdit(data: FormData) {
    if (!editingProduct) return;
    const updated = await api.patch<{ product: AdminProduct }>(
      `/admin/products/${editingProduct._id}`,
      data,
    );
    setProducts((prev) => prev.map((p) => (p._id === editingProduct._id ? updated.product : p)));
    closeModal();
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setConfirmTarget(null);
    setActionError("");
    try {
      await api.delete(`/admin/products/${target._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== target._id));
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError ? err.message : "Couldn't delete that product.",
      );
    }
  }

  const selectedCategoryOption =
    CATEGORY_OPTIONS.find((o) => o.value === categoryFilter) ?? CATEGORY_OPTIONS[0];

  const subtitle = isLoading
    ? "Loading products…"
    : `${products.length} product${products.length === 1 ? "" : "s"} in the catalog.`;
  usePageHeader("Products", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1 className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}>
          Products
        </h1>
        <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">{subtitle}</p>
      </div>

      {(loadError || actionError) && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-400/10 dark:text-red-400">
          {loadError || actionError}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-charcoal/40 dark:text-ivory/40">
            <SearchIcon />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or SKU"
            className="w-full rounded-xl border-2 border-charcoal/15 bg-background py-2.5 pr-4 pl-10 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
          />
        </div>

        <div className="group relative w-full sm:w-52">
          <button
            type="button"
            aria-haspopup="listbox"
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-charcoal/15 bg-background px-3.5 py-2.5 text-sm font-medium text-charcoal/70 transition-colors hover:text-charcoal dark:border-ivory/15 dark:text-ivory/70 dark:hover:text-ivory"
          >
            <span>{selectedCategoryOption.label}</span>
            <ChevronDownIcon />
          </button>

          <div className="invisible absolute top-full right-0 left-0 z-50 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
            <ul
              role="listbox"
              className="max-h-72 overflow-y-auto rounded-xl border border-charcoal/10 bg-background p-2 shadow-lg dark:border-ivory/10"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={option.value === categoryFilter}
                    onClick={() => setCategoryFilter(option.value)}
                    className={`flex w-full cursor-pointer items-center rounded-lg px-4 py-2 text-left text-sm transition-colors hover:bg-charcoal/5 dark:hover:bg-ivory/5 ${
                      option.value === categoryFilter
                        ? "font-medium text-[#225355] dark:text-[#4FB3AB]"
                        : "text-charcoal/70 dark:text-ivory/70"
                    }`}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Link
          href="/products/new"
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#225355] px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-[#1a4042]"
        >
          <PlusIcon />
          Add product
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
        {/* Desktop / tablet table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/10 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/50">
                <th scope="col" className="px-6 py-3 font-medium">Product</th>
                <th scope="col" className="px-6 py-3 font-medium">Category</th>
                <th scope="col" className="px-6 py-3 text-right font-medium">Price</th>
                <th scope="col" className="px-6 py-3 text-right font-medium">Stock</th>
                <th scope="col" className="px-6 py-3 font-medium">Status</th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((product) => (
                <tr
                  key={product._id}
                  className="border-b border-charcoal/5 transition-colors last:border-0 hover:bg-charcoal/[0.03] dark:border-ivory/5 dark:hover:bg-ivory/[0.03]"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveProductImage(product.image)}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-medium text-charcoal dark:text-ivory">{product.name}</p>
                          <FeaturedBadge featured={product.featured} />
                        </div>
                        <p className="truncate text-xs text-charcoal/50 dark:text-ivory/50">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/70 dark:text-ivory/70">
                    {CATEGORY_LABELS[product.category]}
                  </td>
                  <td className="px-6 py-3.5 text-right text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                    {formatNTD(product.price)}
                  </td>
                  <td className="px-6 py-3.5 text-right [font-variant-numeric:tabular-nums]">
                    <span className={product.stock === 0 ? "text-red-600 dark:text-red-400" : "text-charcoal/70 dark:text-ivory/70"}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusPill active={product.isActive} />
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && pageItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-charcoal/50 dark:text-ivory/50">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile card list */}
        <div className="flex flex-col divide-y divide-charcoal/5 lg:hidden dark:divide-ivory/5">
          {pageItems.map((product) => (
            <div key={product._id} className="flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveProductImage(product.image)}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-charcoal dark:text-ivory">{product.name}</p>
                      <FeaturedBadge featured={product.featured} />
                    </div>
                    <p className="truncate text-xs text-charcoal/50 dark:text-ivory/50">
                      {CATEGORY_LABELS[product.category]}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    aria-label={`Edit ${product.name}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                  >
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(product)}
                    aria-label={`Delete ${product.name}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <StatusPill active={product.isActive} />
                <span className="text-xs text-charcoal/50 [font-variant-numeric:tabular-nums] dark:text-ivory/50">
                  {product.stock} in stock
                </span>
                <span className="text-sm font-medium text-charcoal [font-variant-numeric:tabular-nums] dark:text-ivory">
                  {formatNTD(product.price)}
                </span>
              </div>
            </div>
          ))}
          {!isLoading && pageItems.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
              No products found.
            </p>
          )}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          itemLabel="products"
          onPageChange={goToPage}
        />
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Delete this product?"
        message={
          confirmTarget
            ? `${confirmTarget.name} will be permanently removed from the storefront. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete product"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />

      <EditProductModal
        open={modalOpen}
        product={editingProduct}
        onSave={handleSaveEdit}
        onCancel={closeModal}
      />
    </div>
  );
}
