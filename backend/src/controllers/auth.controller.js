import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { COOKIE_OPTIONS } from "../constants.js";
import { notify } from "../utils/notify.js";

const ACCESS_TOKEN_COOKIE_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_TOKEN_COOKIE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Issues a fresh access + refresh token pair for a user, persists the
// refresh token (hashed) on the user document, and sets both as httpOnly
// cookies on the response. Returns the raw tokens too, in case a caller
// needs them (we never send the raw refresh token back in a JSON body).
async function issueTokens(user, res) {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = User.hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  res.cookie("accessToken", accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: ACCESS_TOKEN_COOKIE_MS,
  });
  res.cookie("refreshToken", refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: REFRESH_TOKEN_COOKIE_MS,
  });

  return { accessToken, refreshToken };
}

function clearAuthCookies(res) {
  res.clearCookie("accessToken", COOKIE_OPTIONS);
  res.clearCookie("refreshToken", COOKIE_OPTIONS);
}

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (![name, email, password].every((field) => field?.trim())) {
    throw new ApiError(400, "Name, email and password are all required");
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    throw new ApiError(400, "Please enter a valid email address");
  }
  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({ name: name.trim(), email, password });

  await issueTokens(user, res);

  const safeUser = await User.findById(user._id);

  notify({
    type: "user_joined",
    title: `New customer: ${user.name}`,
    message: `${user.email} just created an account.`,
    relatedId: user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { user: safeUser }, "Account created"));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (![email, password].every((field) => field?.trim())) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password",
  );

  // Same generic message whether the email doesn't exist or the password is
  // wrong — don't let an attacker use this endpoint to enumerate accounts.
  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  await issueTokens(user, res);

  const safeUser = await User.findById(user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, { user: safeUser }, "Logged in"));
});

export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $unset: { refreshToken: 1 },
  });

  clearAuthCookies(res);

  return res.status(200).json(new ApiResponse(200, {}, "Logged out"));
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Please log in again");
  }

  let decoded;
  try {
    decoded = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, "Please log in again");
  }

  const user = await User.findById(decoded._id).select("+refreshToken");

  const incomingHash = User.hashToken(incomingRefreshToken);

  if (!user || user.refreshToken !== incomingHash) {
    // The token's signature is valid but it doesn't match what's on file —
    // either it's already been rotated away, or it's been stolen and reused.
    // Either way, kill the stored session so a replayed token is dead too.
    if (user) {
      await User.findByIdAndUpdate(user._id, { $unset: { refreshToken: 1 } });
    }
    clearAuthCookies(res);
    throw new ApiError(401, "Session expired, please log in again");
  }

  // Rotation: every refresh issues a brand new pair and invalidates the old one.
  await issueTokens(user, res);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Session refreshed"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { user: req.user }, "Current user"));
});
