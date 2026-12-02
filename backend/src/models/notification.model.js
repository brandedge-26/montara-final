import mongoose, { Schema } from "mongoose";

const notificationSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["order_placed", "order_cancelled", "user_joined"],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    // Loosely-typed on purpose — points at an Order or User depending on
    // `type`, and the admin UI doesn't currently need to populate it.
    relatedId: { type: Schema.Types.ObjectId },
    read: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "notifications" },
);

export const Notification = mongoose.model("Notification", notificationSchema);
