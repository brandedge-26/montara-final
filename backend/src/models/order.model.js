import mongoose, { Schema } from "mongoose";
import crypto from "crypto";

// Products stay hardcoded on the frontend (no Product collection yet), so
// each order item is a snapshot of what the customer saw at checkout time —
// not a reference to a Product document.
const orderItemSchema = new Schema(
  {
    productHref: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: String, required: true }, // display string, e.g. "NT$540"
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "An order needs at least one item",
      },
    },
    subtotal: { type: Number, required: true },
    // Snapshot of whatever promo code was applied at checkout — kept even
    // if the code is later edited/deleted, so the order's own history stays
    // accurate.
    discountCode: { type: String, default: null },
    discountAmount: { type: Number, default: 0 },
    contact: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    shippingAddress: {
      address1: { type: String, required: true },
      address2: { type: String, default: "" },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ["Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Processing",
    },
  },
  { timestamps: true, collection: "orders" },
);

orderSchema.statics.generateOrderNumber = function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `MNT-${timestamp}${random}`;
};

export const Order = mongoose.model("Order", orderSchema);
