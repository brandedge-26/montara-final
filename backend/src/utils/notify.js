import { Notification } from "../models/notification.model.js";

// Fire-and-forget — a notification failing to save should never take down
// the order/signup it's describing. Callers don't await this.
export function notify({ type, title, message, relatedId }) {
  Notification.create({ type, title, message, relatedId }).catch((err) => {
    console.error("Failed to create notification:", err);
  });
}
