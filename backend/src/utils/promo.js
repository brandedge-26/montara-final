import { ApiError } from "./ApiError.js";
import { PromoCode } from "../models/promoCode.model.js";

// Shared by the public "validate" endpoint and order creation, so a promo
// code can never be applied to an order under rules the checkout preview
// didn't also enforce.
export async function resolvePromoDiscount(rawCode, subtotal) {
  if (!rawCode?.trim()) {
    throw new ApiError(400, "Please enter a promo code");
  }

  const promoCode = await PromoCode.findOne({
    code: rawCode.trim().toUpperCase(),
  });

  if (!promoCode) {
    throw new ApiError(404, "This promo code doesn't exist");
  }
  if (promoCode.expiresAt.getTime() < Date.now() || promoCode.status === "Expired") {
    throw new ApiError(400, "This promo code has expired");
  }
  if (promoCode.status === "Disabled") {
    throw new ApiError(400, "This promo code is no longer active");
  }
  if (promoCode.status === "Scheduled") {
    throw new ApiError(400, "This promo code isn't active yet");
  }
  if (
    promoCode.usageLimit !== null &&
    promoCode.usageCount >= promoCode.usageLimit
  ) {
    throw new ApiError(400, "This promo code has reached its usage limit");
  }

  const discountAmount =
    promoCode.type === "Percentage"
      ? Math.round((subtotal * promoCode.value) / 100)
      : Math.min(promoCode.value, subtotal);

  return { promoCode, discountAmount };
}
