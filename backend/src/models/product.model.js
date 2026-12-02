import mongoose, { Schema } from "mongoose";

// Admin-managed catalog. Keeps the same category ids the storefront's own
// (separately hardcoded) catalog uses, so a product created here slots
// straight into the matching /collections/<category> page without any
// changes on that side. "gift" is a flag, not a category, mirroring how the
// hardcoded catalog treats its own Gift Edit collection.
export const PRODUCT_CATEGORIES = [
  "food",
  "bath",
  "massage",
  "home",
  "cooking",
  "professional",
  "bags",
  "shilajit",
  "honey",
];

// "none" is the common case — most products aren't spotlighted anywhere.
export const FEATURED_OPTIONS = ["none", "trending", "new-arrival"];

const productSchema = new Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    // Optional — only set on products migrated from the storefront's old
    // hardcoded multi-language catalog. The admin form only collects an
    // English name, so these stay empty (falling back to `name`) for any
    // product created directly through the admin panel.
    nameZh: { type: String, trim: true, default: "" },
    nameJa: { type: String, trim: true, default: "" },
    nameKo: { type: String, trim: true, default: "" },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: PRODUCT_CATEGORIES,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price can't be negative"],
    },
    format: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    // Either "/uploads/<file>" (this server) or a full external URL.
    image: { type: String, required: [true, "An image is required"] },
    // Up to 3 extra angles/details shown alongside the main image — same
    // "/uploads/<file>" or external-URL shape as image above.
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 3,
        message: "Up to 3 additional images are allowed",
      },
    },
    isGiftEdit: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    featured: { type: String, enum: FEATURED_OPTIONS, default: "none" },
    stock: { type: Number, default: 0, min: [0, "Stock can't be negative"] },
    sku: { type: String, required: true, unique: true },
    // The numeric id this product had in the old hardcoded catalog, kept
    // only as a migration audit trail / re-run guard — nothing reads it at
    // request time. Absent on every product created through the admin panel.
    legacyId: { type: Number, unique: true, sparse: true },
  },
  { timestamps: true, collection: "products" },
);

export const Product = mongoose.model("Product", productSchema);
