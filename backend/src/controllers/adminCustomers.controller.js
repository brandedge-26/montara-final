import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { Order } from "../models/order.model.js";
import { Wishlist } from "../models/wishlist.model.js";
import { Review } from "../models/review.model.js";

// Registered customer accounts, newest first — used by the admin dashboard's
// "Customers" stat and the Customers page.
export const getAllCustomers = asyncHandler(async (_req, res) => {
  const customers = await User.find().sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, { customers }, "Customers fetched"));
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findByIdAndDelete(req.params.id);

  if (!customer) {
    throw new ApiError(404, "Customer not found");
  }

  // Clean up everything that pointed at this account — an order/review left
  // behind with a dangling `user` reference would break admin screens that
  // expect it to be populated.
  await Promise.all([
    Order.deleteMany({ user: customer._id }),
    Wishlist.deleteMany({ user: customer._id }),
    Review.deleteMany({ user: customer._id }),
  ]);

  return res.status(200).json(new ApiResponse(200, {}, "Customer deleted"));
});
