"use client";

import type { OrderStatus } from "@/lib/mockData";
import { ORDER_STATUSES, STATUS_STYLES } from "@/lib/orderStatus";

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function StatusSelect({
  value,
  onChange,
}: {
  value: OrderStatus;
  onChange: (status: OrderStatus) => void;
}) {
  return (
    <div
      className={`relative inline-flex items-center rounded-full text-xs font-medium ${STATUS_STYLES[value]}`}
    >
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as OrderStatus)}
        aria-label="Order status"
        className="cursor-pointer appearance-none bg-transparent py-1 pr-6 pl-2.5 focus:outline-none"
      >
        {ORDER_STATUSES.map((status) => (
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
