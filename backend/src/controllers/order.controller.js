import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Order } from "../models/order.model.js";
import { notify } from "../utils/notify.js";
import { resolvePromoDiscount } from "../utils/promo.js";

// Mirrors the frontend's parsePrice (CartContext.tsx) — we don't trust a
// client-supplied subtotal, so it's always recomputed here from the items.
function parsePrice(price) {
  const digits = String(price).replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

function validateItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "Your cart is empty");
  }
  for (const item of items) {
    const hasRequiredFields = [
      item?.productHref,
      item?.name,
      item?.image,
      item?.price,
    ].every((field) => typeof field === "string" && field.trim());
    if (!hasRequiredFields || !Number.isInteger(item?.quantity) || item.quantity < 1) {
      throw new ApiError(400, "One of the items in your cart is invalid");
    }
  }
}

function validateContact(contact) {
  if (
    !contact ||
    ![contact.name, contact.email, contact.phone].every(
      (field) => field?.trim?.(),
    )
  ) {
    throw new ApiError(400, "Name, email and phone are required");
  }
}

function validateAddress(address) {
  if (
    !address ||
    ![address.address1, address.city, address.postalCode, address.country].every(
      (field) => field?.trim?.(),
    )
  ) {
    throw new ApiError(400, "A complete shipping address is required");
  }
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, contact, shippingAddress, promoCode } = req.body;

  validateItems(items);
  validateContact(contact);
  validateAddress(shippingAddress);

  const subtotal = items.reduce(
    (sum, item) => sum + parsePrice(item.price) * item.quantity,
    0,
  );

  // Re-validated here rather than trusting whatever discount the checkout
  // page previewed — a code could have expired or hit its usage limit in
  // the meantime.
  let discountCode = null;
  let discountAmount = 0;
  let appliedPromo = null;
  if (promoCode?.trim()) {
    const resolved = await resolvePromoDiscount(promoCode, subtotal);
    appliedPromo = resolved.promoCode;
    discountCode = appliedPromo.code;
    discountAmount = resolved.discountAmount;
  }

  const order = await Order.create({
    orderNumber: Order.generateOrderNumber(),
    user: req.user._id,
    items,
    subtotal,
    discountCode,
    discountAmount,
    contact: {
      name: contact.name.trim(),
      email: contact.email.trim(),
      phone: contact.phone.trim(),
    },
    shippingAddress: {
      address1: shippingAddress.address1.trim(),
      address2: shippingAddress.address2?.trim() ?? "",
      city: shippingAddress.city.trim(),
      postalCode: shippingAddress.postalCode.trim(),
      country: shippingAddress.country.trim(),
    },
  });

  if (appliedPromo) {
    appliedPromo.usageCount += 1;
    await appliedPromo.save();
  }

  notify({
    type: "order_placed",
    title: `New order ${order.orderNumber}`,
    message: `${order.contact.name} placed an order for NT$${(subtotal - discountAmount).toLocaleString()}.`,
    relatedId: order._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { order }, "Order placed"));
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { orders }, "Orders fetched"));
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { order }, "Order fetched"));
});

// Self-service cancellation — once an order has shipped it's too late for
// the customer to cancel it themselves.
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }
  if (order.status === "Cancelled") {
    throw new ApiError(400, "This order has already been cancelled");
  }
  if (order.status !== "Processing") {
    throw new ApiError(400, `Orders that are already ${order.status.toLowerCase()} can't be cancelled`);
  }

  order.status = "Cancelled";
  await order.save();

  notify({
    type: "order_cancelled",
    title: `Order ${order.orderNumber} cancelled`,
    message: `${order.contact.name}'s order for NT$${order.subtotal.toLocaleString()} was cancelled.`,
    relatedId: order._id,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { order }, "Order cancelled"));
});
