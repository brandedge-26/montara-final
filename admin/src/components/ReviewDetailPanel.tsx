"use client";

import { useEffect, useState } from "react";
import StarRating from "./StarRating";
import { formatProductLabel, type AdminReview } from "@/lib/reviews";

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function ReviewDetailPanel({
  review,
  onClose,
}: {
  review: AdminReview | null;
  onClose: () => void;
}) {
  const open = review !== null;
  // Keep showing the last review while the panel slides closed (review goes
  // null first) — adjusted during render, not in an effect.
  const [displayReview, setDisplayReview] = useState<AdminReview | null>(null);
  if (review && review !== displayReview) {
    setDisplayReview(review);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Close review details"
        tabIndex={-1}
        onClick={onClose}
        className={`fixed inset-0 z-50 cursor-default bg-charcoal/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        className={`font-grotesque fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-[28px] border-t border-charcoal/10 bg-background transition-transform duration-300 lg:inset-x-auto lg:inset-y-0 lg:right-0 lg:h-full lg:max-h-none lg:w-[420px] lg:rounded-none lg:rounded-l-[28px] lg:border-t-0 lg:border-l dark:border-ivory/10 ${
          open ? "translate-y-0 lg:translate-x-0" : "translate-y-full lg:translate-y-0 lg:translate-x-full"
        }`}
      >
        {displayReview && (
          <>
            <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5 dark:border-ivory/10">
              <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                Review details
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="cursor-pointer rounded-full p-1.5 text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <p className="text-sm font-medium text-charcoal dark:text-ivory">
                {formatProductLabel(displayReview.productHref)}
              </p>
              <p className="mt-0.5 text-xs text-charcoal/50 dark:text-ivory/50">
                {displayReview.productHref}
              </p>

              <div className="mt-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-charcoal dark:text-ivory">
                    {displayReview.user?.name ?? "Deleted customer"}
                  </p>
                  <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                    {displayReview.user?.email ??
                      new Date(displayReview.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <StarRating rating={displayReview.rating} size={18} />
              </div>

              <p className="mt-5 rounded-xl bg-[#F5F5F5] p-4 text-sm leading-6 text-charcoal/80 dark:bg-ivory/5 dark:text-ivory/80">
                {displayReview.comment}
              </p>
            </div>
          </>
        )}
      </div>
    </>
  );
}
