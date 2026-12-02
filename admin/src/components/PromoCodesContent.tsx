"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import PromoStatusSelect from "./PromoStatusSelect";
import Pagination from "./Pagination";
import ConfirmDialog from "./ConfirmDialog";
import PromoCodeDetailPanel from "./PromoCodeDetailPanel";
import PromoCodeModal, { type PromoCodeFormData } from "./PromoCodeModal";
import { usePageHeader } from "./PageHeaderContext";
import { api, ApiRequestError } from "@/lib/api";
import { PROMO_STATUSES } from "@/lib/promoStatus";
import {
  formatPromoValue,
  formatExpiryDate,
  toDateInputValue,
  type AdminPromoCode,
  type PromoStatus,
} from "@/lib/promoCodes";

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

function EyeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
      <circle cx="12" cy="12" r="3" />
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

type StatusFilter = PromoStatus | "all";

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  ...PROMO_STATUSES.map((status) => ({ value: status, label: status })),
];

export default function PromoCodesContent() {
  const [promoCodes, setPromoCodes] = useState<AdminPromoCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<AdminPromoCode | null>(null);
  const [detailPromo, setDetailPromo] = useState<AdminPromoCode | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<AdminPromoCode | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ promoCodes: AdminPromoCode[] }>("/admin/promo-codes")
      .then((data) => {
        if (!cancelled) setPromoCodes(data.promoCodes);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiRequestError
              ? err.message
              : "Couldn't load promo codes. Please try again.",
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

  const filtered = promoCodes.filter((promo) => {
    if (statusFilter !== "all" && promo.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return promo.code.toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 when the filters change, or clamp down if the result
  // set shrank below the current page — adjusted during render, not in an
  // effect, per React's "adjusting state when a prop changes" pattern.
  const filterKey = `${query}|${statusFilter}`;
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

  async function handleStatusChange(promo: AdminPromoCode, status: PromoStatus) {
    setActionError("");
    try {
      const data = await api.patch<{ promoCode: AdminPromoCode }>(
        `/admin/promo-codes/${promo._id}`,
        {
          code: promo.code,
          type: promo.type,
          value: promo.value,
          status,
          usageLimit: promo.usageLimit,
          expiresAt: toDateInputValue(promo.expiresAt),
        },
      );
      setPromoCodes((prev) =>
        prev.map((p) => (p._id === promo._id ? data.promoCode : p)),
      );
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError
          ? err.message
          : "Couldn't update that promo code's status.",
      );
    }
  }

  function openCreateModal() {
    setEditingPromo(null);
    setModalOpen(true);
  }

  function openEditModal(promo: AdminPromoCode) {
    setEditingPromo(promo);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingPromo(null);
  }

  async function handleSaveModal(data: PromoCodeFormData) {
    if (editingPromo) {
      const updated = await api.patch<{ promoCode: AdminPromoCode }>(
        `/admin/promo-codes/${editingPromo._id}`,
        data,
      );
      setPromoCodes((prev) =>
        prev.map((p) => (p._id === editingPromo._id ? updated.promoCode : p)),
      );
      if (detailPromo?._id === editingPromo._id) {
        setDetailPromo(updated.promoCode);
      }
    } else {
      const created = await api.post<{ promoCode: AdminPromoCode }>(
        "/admin/promo-codes",
        data,
      );
      setPromoCodes((prev) => [created.promoCode, ...prev]);
    }
    closeModal();
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setConfirmTarget(null);
    setActionError("");
    try {
      await api.delete(`/admin/promo-codes/${target._id}`);
      setPromoCodes((prev) => prev.filter((p) => p._id !== target._id));
      if (detailPromo?._id === target._id) setDetailPromo(null);
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError
          ? err.message
          : "Couldn't delete that promo code.",
      );
    }
  }

  const selectedStatusOption =
    STATUS_FILTER_OPTIONS.find((o) => o.value === statusFilter) ??
    STATUS_FILTER_OPTIONS[0];

  const subtitle = isLoading
    ? "Loading promo codes…"
    : `${promoCodes.length} promo code${promoCodes.length === 1 ? "" : "s"} across the store.`;
  usePageHeader("Promo codes", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Promo codes
        </h1>
        <p className="mt-2 text-sm text-charcoal/60 dark:text-ivory/60">
          {subtitle}
        </p>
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
            placeholder="Search by code"
            className="w-full rounded-xl border-2 border-charcoal/15 bg-background py-2.5 pr-4 pl-10 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
          />
        </div>

        <div className="group relative w-full sm:w-44">
          <button
            type="button"
            aria-haspopup="listbox"
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-charcoal/15 bg-background px-3.5 py-2.5 text-sm font-medium text-charcoal/70 transition-colors hover:text-charcoal dark:border-ivory/15 dark:text-ivory/70 dark:hover:text-ivory"
          >
            <span>{selectedStatusOption.label}</span>
            <ChevronDownIcon />
          </button>

          <div className="invisible absolute top-full right-0 left-0 z-50 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
            <ul
              role="listbox"
              className="overflow-hidden rounded-xl border border-charcoal/10 bg-background p-2 shadow-lg dark:border-ivory/10"
            >
              {STATUS_FILTER_OPTIONS.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={option.value === statusFilter}
                    onClick={() => setStatusFilter(option.value)}
                    className={`flex w-full cursor-pointer items-center rounded-lg px-4 py-2 text-left text-sm transition-colors hover:bg-charcoal/5 dark:hover:bg-ivory/5 ${
                      option.value === statusFilter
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

        <button
          type="button"
          onClick={openCreateModal}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#225355] px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-[#1a4042]"
        >
          <PlusIcon />
          Add promo code
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
        {/* Desktop / tablet table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/10 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/50">
                <th scope="col" className="px-6 py-3 font-medium">
                  Code
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Discount
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Usage
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Expires
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((promo) => (
                <tr
                  key={promo._id}
                  className="border-b border-charcoal/5 transition-colors last:border-0 hover:bg-charcoal/[0.03] dark:border-ivory/5 dark:hover:bg-ivory/[0.03]"
                >
                  <td className="px-6 py-3.5 font-medium text-charcoal dark:text-ivory">
                    {promo.code}
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/70 dark:text-ivory/70">
                    {formatPromoValue(promo)}
                  </td>
                  <td className="px-6 py-3.5">
                    <PromoStatusSelect
                      value={promo.status}
                      onChange={(status) => handleStatusChange(promo, status)}
                    />
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/60 [font-variant-numeric:tabular-nums] dark:text-ivory/60">
                    {promo.usageCount}
                    {promo.usageLimit ? ` / ${promo.usageLimit}` : " (no limit)"}
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/50 dark:text-ivory/50">
                    {formatExpiryDate(promo.expiresAt)}
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailPromo(promo)}
                        aria-label={`View promo code ${promo.code}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      >
                        <EyeIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(promo)}
                        aria-label={`Edit promo code ${promo.code}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(promo)}
                        aria-label={`Delete promo code ${promo.code}`}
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
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-charcoal/50 dark:text-ivory/50"
                  >
                    No promo codes found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile card list */}
        <div className="flex flex-col divide-y divide-charcoal/5 lg:hidden dark:divide-ivory/5">
          {pageItems.map((promo) => (
            <div key={promo._id} className="flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-charcoal dark:text-ivory">
                  {promo.code}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <PromoStatusSelect
                    value={promo.status}
                    onChange={(status) => handleStatusChange(promo, status)}
                  />
                  <button
                    type="button"
                    onClick={() => setDetailPromo(promo)}
                    aria-label={`View promo code ${promo.code}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                  >
                    <EyeIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(promo)}
                    aria-label={`Edit promo code ${promo.code}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                  >
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(promo)}
                    aria-label={`Delete promo code ${promo.code}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
              <p className="text-sm text-charcoal/70 dark:text-ivory/70">
                {formatPromoValue(promo)}
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-charcoal/50 dark:text-ivory/50">
                  Expires {formatExpiryDate(promo.expiresAt)}
                </span>
                <span className="text-xs text-charcoal/50 [font-variant-numeric:tabular-nums] dark:text-ivory/50">
                  {promo.usageCount}
                  {promo.usageLimit ? ` / ${promo.usageLimit}` : " uses"}
                </span>
              </div>
            </div>
          ))}
          {!isLoading && pageItems.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
              No promo codes found.
            </p>
          )}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          itemLabel="promo codes"
          onPageChange={goToPage}
        />
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Delete this promo code?"
        message={
          confirmTarget
            ? `${confirmTarget.code} will be permanently removed and can no longer be redeemed.`
            : ""
        }
        confirmLabel="Delete code"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />

      <PromoCodeDetailPanel
        promo={detailPromo}
        onClose={() => setDetailPromo(null)}
      />

      <PromoCodeModal
        open={modalOpen}
        promo={editingPromo}
        onSave={handleSaveModal}
        onCancel={closeModal}
      />
    </div>
  );
}
