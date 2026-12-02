import { formatNTD } from "./orders";

export type PromoType = "Percentage" | "Fixed amount";
export type PromoStatus = "Active" | "Scheduled" | "Expired" | "Disabled";

export type AdminPromoCode = {
  _id: string;
  code: string;
  type: PromoType;
  value: number;
  status: PromoStatus;
  usageCount: number;
  usageLimit: number | null;
  expiresAt: string; // ISO datetime, as stored/returned by the backend
};

// Orders (and so promo discounts) are in NT$ — mockData's formatPromoValue
// formats USD, which would misrepresent a "Fixed amount" discount.
export function formatPromoValue(promo: Pick<AdminPromoCode, "type" | "value">): string {
  return promo.type === "Percentage"
    ? `${promo.value}% off`
    : `${formatNTD(promo.value)} off`;
}

export function formatExpiryDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

// For <input type="date">, which needs a plain "YYYY-MM-DD" value.
export function toDateInputValue(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}
