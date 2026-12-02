"use client";

import { useEffect, useState } from "react";
import localFont from "next/font/local";
import PromoStatusBadge from "./PromoStatusBadge";
import { formatPromoValue, formatExpiryDate, type AdminPromoCode } from "@/lib/promoCodes";

const simpleMichael = localFont({
  src: "../../public/fonts/Simple Michael.otf",
  variable: "--font-simple-michael",
});

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function PromoCodeDetailPanel({
  promo,
  onClose,
}: {
  promo: AdminPromoCode | null;
  onClose: () => void;
}) {
  const open = promo !== null;
  // Keep showing the last promo while the panel slides closed (promo goes
  // null first) — adjusted during render, not in an effect.
  const [displayPromo, setDisplayPromo] = useState<AdminPromoCode | null>(null);
  if (promo && promo !== displayPromo) {
    setDisplayPromo(promo);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const usagePct =
    displayPromo?.usageLimit && displayPromo.usageLimit > 0
      ? Math.min(100, Math.round((displayPromo.usageCount / displayPromo.usageLimit) * 100))
      : null;

  return (
    <>
      <button
        type="button"
        aria-label="Close promo code details"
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
        {displayPromo && (
          <>
            <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5 dark:border-ivory/10">
              <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                Promo code details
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
              <div className="flex items-center justify-between gap-3">
                <h2
                  className={`${simpleMichael.className} truncate text-2xl text-charcoal dark:text-ivory`}
                >
                  {displayPromo.code}
                </h2>
                <PromoStatusBadge status={displayPromo.status} />
              </div>

              <p className="mt-1 text-sm text-charcoal/60 dark:text-ivory/60">
                {formatPromoValue(displayPromo)}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#F5F5F5] p-3 text-center dark:bg-ivory/5">
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Type
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal dark:text-ivory">
                    {displayPromo.type}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-charcoal/50 uppercase dark:text-ivory/50">
                    Expires
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-charcoal dark:text-ivory">
                    {formatExpiryDate(displayPromo.expiresAt)}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-charcoal/50 uppercase dark:text-ivory/50">
                    Usage
                  </p>
                  <p className="text-xs text-charcoal/50 dark:text-ivory/50">
                    {displayPromo.usageCount}
                    {displayPromo.usageLimit ? ` / ${displayPromo.usageLimit}` : " uses (no limit)"}
                  </p>
                </div>
                {usagePct !== null && (
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-charcoal/10 dark:bg-ivory/10">
                    <div
                      className="h-full rounded-full bg-[#225355] dark:bg-[#4FB3AB]"
                      style={{ width: `${usagePct}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
