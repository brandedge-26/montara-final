import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";

// Protects a route: requires a valid, unexpired access token.
// Reads it from the httpOnly cookie first (normal browser flow); falls back
// to an "Authorization: Bearer <token>" header for non-browser/API clients.
export const verifyJWT = asyncHandler(async (req, _res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Not authenticated");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Session expired or invalid, please log in again");
  }

  const user = await User.findById(decoded._id);
  if (!user) {
    throw new ApiError(401, "User no longer exists");
  }

  req.user = user;
  next();
});

// For routes that are public but behave slightly differently for a logged-in
// caller (e.g. "is this my review?") — never throws, just leaves req.user
// undefined if there's no token or it's invalid/expired.
export const attachUserIfPresent = asyncHandler(async (req, _res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
      req.user = (await User.findById(decoded._id)) || undefined;
    } catch {
      // Invalid/expired token on an optional-auth route — just proceed as
      // a signed-out visitor rather than failing the request.
    }
  }

  next();
});
