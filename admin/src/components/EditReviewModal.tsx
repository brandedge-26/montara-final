"use client";

import { useState } from "react";
import { formatProductLabel, type AdminReview } from "@/lib/reviews";

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 2 3.09 6.26L21 9.27l-4.5 4.39L17.64 20 12 16.77 6.36 20l1.14-6.34L3 9.27l5.91-1.01L12 2Z" />
    </svg>
  );
}

export default function EditReviewModal({
  review,
  onSave,
  onCancel,
}: {
  review: AdminReview | null;
  onSave: (id: string, changes: { rating: number; comment: string }) => void;
  onCancel: () => void;
}) {
  const open = review !== null;
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // Load the clicked review's values into the form the moment a different
  // review is opened — adjusted during render, not in an effect.
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (review && review._id !== loadedFor) {
    setLoadedFor(review._id);
    setRating(review.rating);
    setComment(review.comment);
  }

  function handleSave() {
    if (!review) return;
    onSave(review._id, { rating, comment });
  }

  return (
    <>
      <button
        type="button"
        aria-hidden={!open}
        tabIndex={-1}
        onClick={onCancel}
        className={`fixed inset-0 z-[60] cursor-default bg-charcoal/50 backdrop-blur-sm transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <div
          className={`font-grotesque w-full max-w-sm rounded-2xl border border-charcoal/10 bg-background p-6 shadow-xl transition-transform duration-200 dark:border-ivory/10 ${
            open ? "scale-100" : "scale-95"
          }`}
        >
          <h2 className="text-base font-medium text-charcoal dark:text-ivory">
            Edit review
          </h2>
          {review && (
            <p className="mt-1 truncate text-xs text-charcoal/50 dark:text-ivory/50">
              {formatProductLabel(review.productHref)} —{" "}
              {review.user?.name ?? "Deleted customer"}
            </p>
          )}

          <div className="mt-4 flex items-center gap-1 text-amber-500">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className="cursor-pointer"
              >
                <StarIcon filled={n <= rating} />
              </button>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="mt-4 w-full resize-none rounded-xl border-2 border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus:border-[#225355] focus:outline-none dark:border-ivory/15 dark:bg-transparent dark:text-ivory"
          />

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer rounded-xl border-2 border-charcoal/15 px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-charcoal/5 dark:border-ivory/15 dark:text-ivory dark:hover:bg-ivory/5"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="cursor-pointer rounded-xl bg-[#225355] px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-[#1a4042]"
            >
              Save changes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
