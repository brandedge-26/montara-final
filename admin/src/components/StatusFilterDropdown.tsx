"use client";

import { ORDER_STATUSES } from "@/lib/orderStatus";
import type { OrderStatus } from "@/lib/mockData";

const OPTIONS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  ...ORDER_STATUSES.map((status) => ({ value: status, label: status })),
];

export default function StatusFilterDropdown({
  value,
  onChange,
}: {
  value: OrderStatus | "all";
  onChange: (value: OrderStatus | "all") => void;
}) {
  const selected = OPTIONS.find((o) => o.value === value) ?? OPTIONS[0];

  return (
    <div className="group relative w-full sm:w-44">
      <button
        type="button"
        aria-haspopup="listbox"
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border-2 border-charcoal/15 bg-background px-3.5 py-2.5 text-sm font-medium text-charcoal/70 transition-colors hover:text-charcoal dark:border-ivory/15 dark:text-ivory/70 dark:hover:text-ivory"
      >
        <span>{selected.label}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 transition-transform duration-200 group-hover:rotate-180"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div className="invisible absolute top-full right-0 left-0 z-50 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
        <ul
          role="listbox"
          className="overflow-hidden rounded-xl border border-charcoal/10 bg-background p-2 shadow-lg dark:border-ivory/10"
        >
          {OPTIONS.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => onChange(option.value)}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-4 py-2 text-left text-sm transition-colors hover:bg-charcoal/5 dark:hover:bg-ivory/5 ${
                  option.value === value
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
  );
}
