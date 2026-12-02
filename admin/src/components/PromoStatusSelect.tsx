"use client";

import type { PromoStatus } from "@/lib/mockData";
import { PROMO_STATUSES, PROMO_STATUS_STYLES } from "@/lib/promoStatus";

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function PromoStatusSelect({
  value,
  onChange,
}: {
  value: PromoStatus;
  onChange: (status: PromoStatus) => void;
}) {
  return (
    <div
      className={`relative inline-flex items-center rounded-full text-xs font-medium ${PROMO_STATUS_STYLES[value]}`}
    >
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as PromoStatus)}
        aria-label="Promo code status"
        className="cursor-pointer appearance-none bg-transparent py-1 pr-6 pl-2.5 focus:outline-none"
      >
        {PROMO_STATUSES.map((status) => (
          <option key={status} value={status} className="text-charcoal">
            {status}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2">
        <ChevronDownIcon />
      </span>
    </div>
  );
}
