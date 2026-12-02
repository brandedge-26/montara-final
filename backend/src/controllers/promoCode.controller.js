import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { resolvePromoDiscount } from "../utils/promo.js";

// Public — a visitor should be able to see whether a code works before
// signing in. Doesn't touch usageCount; that only increments once an order
// actually goes through (see order.controller.js's createOrder).
export const validatePromoCode = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const safeSubtotal = Number(subtotal) || 0;

  const { promoCode, discountAmount } = await resolvePromoDiscount(
    code,
    safeSubtotal,
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        code: promoCode.code,
        type: promoCode.type,
        value: promoCode.value,
        discountAmount,
      },
      "Promo code applied",
    ),
  );
});
