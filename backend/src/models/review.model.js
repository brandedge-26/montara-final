import mongoose, { Schema } from "mongoose";

// Products stay hardcoded on the frontend, so a review is keyed by the
// product's href rather than a Product document reference. One review per
// user per product — submitting again edits the existing one.
const reviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    productHref: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true, collection: "reviews" },
);

reviewSchema.index({ user: 1, productHref: 1 }, { unique: true });

export const Review = mongoose.model("Review", reviewSchema);
