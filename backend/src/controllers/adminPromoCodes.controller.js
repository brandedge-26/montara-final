import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { PromoCode } from "../models/promoCode.model.js";

const VALID_TYPES = ["Percentage", "Fixed amount"];
const VALID_STATUSES = ["Active", "Scheduled", "Expired", "Disabled"];

function validatePromoFields({ code, type, value, status, usageLimit, expiresAt }) {
  if (!code?.trim()) {
    throw new ApiError(400, "Please enter a code");
  }
  if (!VALID_TYPES.includes(type)) {
    throw new ApiError(400, "Invalid discount type");
  }
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    throw new ApiError(400, "Please enter a valid value");
  }
  if (type === "Percentage" && value > 100) {
    throw new ApiError(400, "A percentage discount can't exceed 100");
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new ApiError(400, "Invalid status");
  }
  if (
    usageLimit !== null &&
    usageLimit !== undefined &&
    (typeof usageLimit !== "number" || !Number.isInteger(usageLimit) || usageLimit <= 0)
  ) {
    throw new ApiError(400, "Usage limit must be a positive whole number");
  }
  const expiry = new Date(expiresAt);
  if (!expiresAt || Number.isNaN(expiry.getTime())) {
    throw new ApiError(400, "Please enter a valid expiry date");
  }
}

export const getAllPromoCodes = asyncHandler(async (_req, res) => {
  const promoCodes = await PromoCode.find().sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, { promoCodes }, "Promo codes fetched"));
});

export const createPromoCode = asyncHandler(async (req, res) => {
  const { code, type, value, status, usageLimit, expiresAt } = req.body;

  validatePromoFields({ code, type, value, status, usageLimit, expiresAt });

  const existing = await PromoCode.findOne({ code: code.trim().toUpperCase() });
  if (existing) {
    throw new ApiError(409, "A promo code with this name already exists");
  }

  const promoCode = await PromoCode.create({
    code: code.trim(),
    type,
    value,
    status: status ?? "Active",
    usageLimit: usageLimit ?? null,
    expiresAt: new Date(expiresAt),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { promoCode }, "Promo code created"));
});

export const updatePromoCode = asyncHandler(async (req, res) => {
  const { code, type, value, status, usageLimit, expiresAt } = req.body;

  validatePromoFields({ code, type, value, status, usageLimit, expiresAt });

  const duplicate = await PromoCode.findOne({
    code: code.trim().toUpperCase(),
    _id: { $ne: req.params.id },
  });
  if (duplicate) {
    throw new ApiError(409, "A promo code with this name already exists");
  }

  const promoCode = await PromoCode.findByIdAndUpdate(
    req.params.id,
    {
      code: code.trim(),
      type,
      value,
      status,
      usageLimit: usageLimit ?? null,
      expiresAt: new Date(expiresAt),
    },
    { new: true, runValidators: true },
  );

  if (!promoCode) {
    throw new ApiError(404, "Promo code not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { promoCode }, "Promo code updated"));
});

export const deletePromoCode = asyncHandler(async (req, res) => {
  const promoCode = await PromoCode.findByIdAndDelete(req.params.id);

  if (!promoCode) {
    throw new ApiError(404, "Promo code not found");
  }

  return res.status(200).json(new ApiResponse(200, {}, "Promo code deleted"));
});
