import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Notification } from "../models/notification.model.js";

// Most recent first, capped so the admin panel never has to render an
// unbounded list — old notifications are still there, just not fetched.
const LIST_LIMIT = 200;

export const getAllNotifications = asyncHandler(async (req, res) => {
  // Respect this admin's own display preferences (Settings page) — a type
  // they've turned off is excluded, not just marked read. Defaults to on
  // for a type that predates notificationPrefs being set.
  const prefs = req.admin.notificationPrefs ?? {};
  const enabledTypes = ["order_placed", "order_cancelled", "user_joined"].filter(
    (type) => prefs[type] !== false,
  );

  const notifications = await Notification.find({ type: { $in: enabledTypes } })
    .sort({ createdAt: -1 })
    .limit(LIST_LIMIT);

  return res
    .status(200)
    .json(new ApiResponse(200, { notifications }, "Notifications fetched"));
});

export const toggleRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  notification.read = !notification.read;
  await notification.save();

  return res
    .status(200)
    .json(new ApiResponse(200, { notification }, "Notification updated"));
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findByIdAndDelete(req.params.id);

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Notification deleted"));
});
