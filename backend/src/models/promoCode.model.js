import mongoose, { Schema } from "mongoose";

const promoCodeSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["Percentage", "Fixed amount"],
      required: true,
    },
    value: { type: Number, required: true, min: 0 },
    // Admin-controlled on/off switch. "Expired" is derived from expiresAt at
    // validation time regardless of this flag, so a code can't be used past
    // its date just because someone forgot to flip it — see
    // promoCode.controller.js's validatePromoCode.
    status: {
      type: String,
      enum: ["Active", "Scheduled", "Expired", "Disabled"],
      default: "Active",
    },
    usageCount: { type: Number, default: 0 },
    usageLimit: { type: Number, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "promocodes" },
);

export const PromoCode = mongoose.model("PromoCode", promoCodeSchema);
