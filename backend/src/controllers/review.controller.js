import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Review } from "../models/review.model.js";

// Public — anyone browsing a product sees its reviews. If the request did
// carry a valid session (attachUserIfPresent), we also point out which
// review (if any) belongs to them, so the frontend can offer "edit" instead
// of "write a review".
export const getProductReviews = asyncHandler(async (req, res) => {
  const { productHref } = req.query;

  if (!productHref?.trim()) {
    throw new ApiError(400, "productHref is required");
  }

  const reviews = await Review.find({ productHref })
    .sort({ createdAt: -1 })
    .populate("user", "name");

  const count = reviews.length;
  const average =
    count === 0
      ? 0
      : reviews.reduce((sum, review) => sum + review.rating, 0) / count;

  const myReview = req.user
    ? reviews.find((review) => review.user._id.equals(req.user._id)) ?? null
    : null;

  return res.status(200).json(
    new ApiResponse(
      200,
      { reviews, average, count, myReview },
      "Reviews fetched",
    ),
  );
});

// One review per user per product — calling this again just edits it.
export const upsertReview = asyncHandler(async (req, res) => {
  const { productHref, rating, comment } = req.body;

  if (!productHref?.trim()) {
    throw new ApiError(400, "productHref is required");
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(400, "Rating must be a whole number from 1 to 5");
  }
  if (!comment?.trim()) {
    throw new ApiError(400, "A comment is required");
  }

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, productHref },
    { rating, comment: comment.trim() },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
  ).populate("user", "name");

  return res
    .status(200)
    .json(new ApiResponse(200, { review }, "Review saved"));
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  await review.deleteOne();

  return res.status(200).json(new ApiResponse(200, {}, "Review deleted"));
});
