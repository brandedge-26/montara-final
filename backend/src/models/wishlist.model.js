import mongoose, { Schema } from "mongoose";

// One document per user. Items are a snapshot (href/name/image/price) since
// products are still hardcoded on the frontend — there's no Product
// collection to reference yet.
const wishlistItemSchema = new Schema(
  {
    productHref: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: String, required: true },
  },
  { _id: false },
);

const wishlistSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: { type: [wishlistItemSchema], default: [] },
  },
  { timestamps: true, collection: "wishlists" },
);

export const Wishlist = mongoose.model("Wishlist", wishlistSchema);
