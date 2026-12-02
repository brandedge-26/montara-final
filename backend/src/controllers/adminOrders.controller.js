import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Order } from "../models/order.model.js";
import { notify } from "../utils/notify.js";

const VALID_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

// Admin sees every customer's orders — no ownership filter, unlike the
// customer-facing order.controller.js.
export const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate("user", "name email");

  return res
    .status(200)
    .json(new ApiResponse(200, { orders }, "Orders fetched"));
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, "Invalid status");
  }

  const previous = await Order.findById(req.params.id);
  if (!previous) {
    throw new ApiError(404, "Order not found");
  }
  const wasAlreadyCancelled = previous.status === "Cancelled";

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true },
  ).populate("user", "name email");

  if (status === "Cancelled" && !wasAlreadyCancelled) {
    notify({
      type: "order_cancelled",
      title: `Order ${order.orderNumber} cancelled`,
      message: `${order.contact.name}'s order for NT$${order.subtotal.toLocaleString()} was cancelled.`,
      relatedId: order._id,
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { order }, "Order updated"));
});

export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return res.status(200).json(new ApiResponse(200, {}, "Order deleted"));
});
