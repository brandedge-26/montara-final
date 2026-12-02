"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import StarRating from "./StarRating";
import Pagination from "./Pagination";
import ConfirmDialog from "./ConfirmDialog";
import ReviewDetailPanel from "./ReviewDetailPanel";
import EditReviewModal from "./EditReviewModal";
import { usePageHeader } from "./PageHeaderContext";
import { api, ApiRequestError } from "@/lib/api";
import { formatProductLabel, type AdminReview } from "@/lib/reviews";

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

export default function ReviewsContent() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [confirmTarget, setConfirmTarget] = useState<AdminReview | null>(null);
  const [detailReview, setDetailReview] = useState<AdminReview | null>(null);
  const [editReview, setEditReview] = useState<AdminReview | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ reviews: AdminReview[] }>("/admin/reviews")
      .then((data) => {
        if (!cancelled) setReviews(data.reviews);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiRequestError
              ? err.message
              : "Couldn't load reviews. Please try again.",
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

  const filtered = reviews.filter((review) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      formatProductLabel(review.productHref).toLowerCase().includes(q) ||
      (review.user?.name ?? "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageReviews = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setPage(1);
  } else if (page > totalPages) {
    setPage(totalPages);
  }

  function goToPage(next: number) {
    setPage(Math.min(Math.max(next, 1), totalPages));
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const target = confirmTarget;
    setConfirmTarget(null);
    setActionError("");
    try {
      await api.delete(`/admin/reviews/${target._id}`);
      setReviews((prev) => prev.filter((r) => r._id !== target._id));
      if (detailReview?._id === target._id) setDetailReview(null);
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError
          ? err.message
          : "Couldn't delete that review.",
      );
    }
  }

  async function saveEdit(id: string, changes: { rating: number; comment: string }) {
    setActionError("");
    try {
      const data = await api.patch<{ review: AdminReview }>(
        `/admin/reviews/${id}`,
        changes,
      );
      setReviews((prev) => prev.map((r) => (r._id === id ? data.review : r)));
      setEditReview(null);
    } catch (err) {
      setActionError(
        err instanceof ApiRequestError
          ? err.message
          : "Couldn't save that review.",
      );
    }
  }

  const subtitle = isLoading
    ? "Loading reviews…"
    : `${reviews.length} review${reviews.length === 1 ? "" : "s"} across all products.`;
  usePageHeader("Reviews", subtitle);

  return (
    <div className="font-grotesque p-[10px] lg:px-8 lg:pt-4 lg:pb-8">
      <div className="lg:hidden">
        <h1
          className={`${simpleMichael.className} text-3xl text-charcoal dark:text-ivory`}
        >
          Reviews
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

      <div className="relative mt-6 max-w-sm">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-charcoal/40 dark:text-ivory/40">
          <SearchIcon />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by product or reviewer"
          className="w-full rounded-xl border-2 border-charcoal/15 bg-background py-2.5 pr-4 pl-10 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:text-ivory dark:placeholder:text-ivory/40"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-charcoal/10 bg-background dark:border-ivory/10">
        {/* Desktop / tablet table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal/10 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/50">
                <th scope="col" className="px-6 py-3 font-medium">
                  Product
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Reviewer
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Rating
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Comment
                </th>
                <th scope="col" className="px-6 py-3 font-medium">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageReviews.map((review) => (
                <tr
                  key={review._id}
                  className="border-b border-charcoal/5 transition-colors last:border-0 hover:bg-charcoal/[0.03] dark:border-ivory/5 dark:hover:bg-ivory/[0.03]"
                >
                  <td className="px-6 py-3.5">
                    <p className="max-w-[200px] truncate font-medium text-charcoal dark:text-ivory">
                      {formatProductLabel(review.productHref)}
                    </p>
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/70 dark:text-ivory/70">
                    {review.user?.name ?? "Deleted customer"}
                  </td>
                  <td className="px-6 py-3.5">
                    <StarRating rating={review.rating} />
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/60 dark:text-ivory/60">
                    <p className="max-w-[260px] truncate">{review.comment}</p>
                  </td>
                  <td className="px-6 py-3.5 text-charcoal/50 dark:text-ivory/50">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailReview(review)}
                        aria-label={`View review by ${review.user?.name ?? "deleted customer"}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      >
                        <EyeIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditReview(review)}
                        aria-label={`Edit review by ${review.user?.name ?? "deleted customer"}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                      >
                        <PencilIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(review)}
                        aria-label={`Delete review by ${review.user?.name ?? "deleted customer"}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && pageReviews.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-charcoal/50 dark:text-ivory/50"
                  >
                    No reviews yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile card list */}
        <div className="flex flex-col divide-y divide-charcoal/5 lg:hidden dark:divide-ivory/5">
          {pageReviews.map((review) => (
            <div key={review._id} className="flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-charcoal dark:text-ivory">
                    {formatProductLabel(review.productHref)}
                  </p>
                  <p className="truncate text-xs text-charcoal/50 dark:text-ivory/50">
                    {review.user?.name ?? "Deleted customer"} ·{" "}
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDetailReview(review)}
                    aria-label={`View review by ${review.user?.name ?? "deleted customer"}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                  >
                    <EyeIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditReview(review)}
                    aria-label={`Edit review by ${review.user?.name ?? "deleted customer"}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/40 dark:hover:bg-ivory/5 dark:hover:text-ivory"
                  >
                    <PencilIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(review)}
                    aria-label={`Delete review by ${review.user?.name ?? "deleted customer"}`}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 text-charcoal/40 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ivory/40 dark:hover:bg-red-400/10 dark:hover:text-red-400"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>

              <StarRating rating={review.rating} />

              <p className="line-clamp-2 text-sm text-charcoal/70 dark:text-ivory/70">
                {review.comment}
              </p>
            </div>
          ))}
          {!isLoading && pageReviews.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-charcoal/50 dark:text-ivory/50">
              No reviews yet.
            </p>
          )}
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          itemLabel="reviews"
          onPageChange={goToPage}
        />
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Delete this review?"
        message={
          confirmTarget
            ? `The review by ${confirmTarget.user?.name ?? "this customer"} on ${formatProductLabel(confirmTarget.productHref)} will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete review"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />

      <ReviewDetailPanel
        review={detailReview}
        onClose={() => setDetailReview(null)}
      />

      <EditReviewModal
        review={editReview}
        onSave={saveEdit}
        onCancel={() => setEditReview(null)}
      />
    </div>
  );
}
