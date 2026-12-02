import type { OrderStatus } from "./mockData";

export const ORDER_STATUSES: OrderStatus[] = [
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const STATUS_STYLES: Record<OrderStatus, string> = {
  Delivered:
    "bg-green-50 text-green-700 dark:bg-green-400/10 dark:text-green-400",
  Shipped: "bg-[#225355]/10 text-[#225355] dark:bg-[#4FB3AB]/10 dark:text-[#4FB3AB]",
  Processing:
    "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400",
  Cancelled: "bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-400",
};

export const STATUS_DOT: Record<OrderStatus, string> = {
  Delivered: "bg-green-600 dark:bg-green-400",
  Shipped: "bg-[#225355] dark:bg-[#4FB3AB]",
  Processing: "bg-amber-600 dark:bg-amber-400",
  Cancelled: "bg-red-600 dark:bg-red-400",
};
