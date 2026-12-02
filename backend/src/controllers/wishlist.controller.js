import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Wishlist } from "../models/wishlist.model.js";

async function findOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, items: [] });
  }
  return wishlist;
}

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await findOrCreateWishlist(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, { items: wishlist.items }, "Wishlist fetched"));
});

// Mirrors the frontend's toggleWishlist — one call either adds or removes
// the item, so the client doesn't need to know which beforehand.
export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productHref, name, image, price } = req.body;

  if (!productHref?.trim()) {
    throw new ApiError(400, "productHref is required");
  }

  const wishlist = await findOrCreateWishlist(req.user._id);

  const alreadyExists = wishlist.items.some(
    (item) => item.productHref === productHref,
  );

  if (alreadyExists) {
    wishlist.items = wishlist.items.filter(
      (item) => item.productHref !== productHref,
    );
  } else {
    if (![name, image, price].every((field) => field?.trim?.())) {
      throw new ApiError(400, "name, image and price are required to add an item");
    }
    wishlist.items.push({ productHref, name, image, price });
  }

  await wishlist.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { items: wishlist.items }, "Wishlist updated"));
});
