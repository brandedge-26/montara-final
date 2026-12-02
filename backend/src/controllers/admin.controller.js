import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Admin } from "../models/admin.model.js";
import { ADMIN_COOKIE_OPTIONS } from "../constants.js";

const ACCESS_TOKEN_COOKIE_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_COOKIE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// There is no public admin signup — admin accounts only ever come from the
// seed script (src/scripts/seedAdmin.js) or being added directly in Mongo.
async function issueTokens(admin, res) {
  const accessToken = admin.generateAccessToken();
  const refreshToken = admin.generateRefreshToken();

  admin.refreshToken = Admin.hashToken(refreshToken);
  await admin.save({ validateBeforeSave: false });

  res.cookie("adminAccessToken", accessToken, {
    ...ADMIN_COOKIE_OPTIONS,
    maxAge: ACCESS_TOKEN_COOKIE_MS,
  });
  res.cookie("adminRefreshToken", refreshToken, {
    ...ADMIN_COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_COOKIE_MS,
  });

  return { accessToken, refreshToken };
}

function clearAuthCookies(res) {
  res.clearCookie("adminAccessToken", ADMIN_COOKIE_OPTIONS);
  res.clearCookie("adminRefreshToken", ADMIN_COOKIE_OPTIONS);
}

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (![email, password].every((field) => field?.trim())) {
    throw new ApiError(400, "Email and password are required");
  }

  const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select(
    "+password",
  );

  if (!admin || !(await admin.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  await issueTokens(admin, res);

  const safeAdmin = await Admin.findById(admin._id);

  return res
    .status(200)
    .json(new ApiResponse(200, { admin: safeAdmin }, "Logged in"));
});

export const adminLogout = asyncHandler(async (req, res) => {
  await Admin.findByIdAndUpdate(req.admin._id, {
    $unset: { refreshToken: 1 },
  });

  clearAuthCookies(res);

  return res.status(200).json(new ApiResponse(200, {}, "Logged out"));
});

export const refreshAdminAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.adminRefreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Please log in again");
  }

  let decoded;
  try {
    decoded = jwt.verify(
      incomingRefreshToken,
      process.env.ADMIN_REFRESH_TOKEN_SECRET,
    );
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, "Please log in again");
  }

  const admin = await Admin.findById(decoded._id).select("+refreshToken");

  const incomingHash = Admin.hashToken(incomingRefreshToken);

  if (!admin || admin.refreshToken !== incomingHash) {
    if (admin) {
      await Admin.findByIdAndUpdate(admin._id, { $unset: { refreshToken: 1 } });
    }
    clearAuthCookies(res);
    throw new ApiError(401, "Session expired, please log in again");
  }

  await issueTokens(admin, res);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Session refreshed"));
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { admin: req.admin }, "Current admin"));
});

// Name only — email is intentionally not editable here (it's the admin's
// login identity), and there's no self-service admin signup to begin with.
export const updateAdminProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name?.trim()) {
    throw new ApiError(400, "Name is required");
  }

  const admin = await Admin.findByIdAndUpdate(
    req.admin._id,
    { name: name.trim() },
    { new: true, runValidators: true },
  );

  return res
    .status(200)
    .json(new ApiResponse(200, { admin }, "Profile updated"));
});

const NOTIFICATION_TYPES = ["order_placed", "order_cancelled", "user_joined"];

// Display-only filter for the admin's own Notifications page — see
// notificationPrefs on the Admin model.
export const updateNotificationPrefs = asyncHandler(async (req, res) => {
  const updates = {};
  for (const type of NOTIFICATION_TYPES) {
    if (typeof req.body[type] === "boolean") {
      updates[`notificationPrefs.${type}`] = req.body[type];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid notification preferences supplied");
  }

  const admin = await Admin.findByIdAndUpdate(
    req.admin._id,
    { $set: updates },
    { new: true, runValidators: true },
  );

  return res
    .status(200)
    .json(new ApiResponse(200, { admin }, "Notification preferences updated"));
});

export const changeAdminPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (![currentPassword, newPassword].every((field) => field?.trim())) {
    throw new ApiError(400, "Current and new password are required");
  }
  if (newPassword.length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters");
  }

  const admin = await Admin.findById(req.admin._id).select("+password");

  if (!(await admin.isPasswordCorrect(currentPassword))) {
    throw new ApiError(401, "Current password is incorrect");
  }

  admin.password = newPassword;
  await admin.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password updated"));
});
