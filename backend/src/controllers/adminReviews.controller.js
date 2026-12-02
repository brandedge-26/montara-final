import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Review } from "../models/review.model.js";

// Every review across every product, newest first — admin moderation view.
export const getAllReviews = asyncHandler(async (_req, res) => {
  const reviews = await Review.find()
    .sort({ createdAt: -1 })
    .populate("user", "name email");

  return res
    .status(200)
    .json(new ApiResponse(200, { reviews }, "Reviews fetched"));
});

// Unlike the customer-facing upsertReview, admin can edit ANY review, not
// just their own.
export const updateReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(400, "Rating must be a whole number from 1 to 5");
  }
  if (!comment?.trim()) {
    throw new ApiError(400, "A comment is required");
  }

  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { rating, comment: comment.trim() },
    { new: true, runValidators: true },
  ).populate("user", "name email");

  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { review }, "Review updated"));
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);

  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  return res.status(200).json(new ApiResponse(200, {}, "Review deleted"));
});
