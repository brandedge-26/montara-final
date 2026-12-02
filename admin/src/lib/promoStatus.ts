import type { PromoStatus } from "./mockData";

export const PROMO_STATUSES: PromoStatus[] = [
  "Active",
  "Scheduled",
  "Expired",
  "Disabled",
];

export const PROMO_STATUS_STYLES: Record<PromoStatus, string> = {
  Active:
    "bg-green-50 text-green-700 dark:bg-green-400/10 dark:text-green-400",
  Scheduled:
    "bg-[#225355]/10 text-[#225355] dark:bg-[#4FB3AB]/10 dark:text-[#4FB3AB]",
  Expired:
    "bg-charcoal/5 text-charcoal/60 dark:bg-ivory/10 dark:text-ivory/60",
  Disabled: "bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-400",
};

export const PROMO_STATUS_DOT: Record<PromoStatus, string> = {
  Active: "bg-green-600 dark:bg-green-400",
  Scheduled: "bg-[#225355] dark:bg-[#4FB3AB]",
  Expired: "bg-charcoal/40 dark:bg-ivory/40",
  Disabled: "bg-red-600 dark:bg-red-400",
};
