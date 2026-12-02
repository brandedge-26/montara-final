import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Admin } from "../models/admin.model.js";

// Mirrors verifyJWT (auth.middleware.js) but reads the admin-only cookie
// and verifies against the admin-only secret, so a customer's token is
// structurally incapable of passing this check.
export const verifyAdminJWT = asyncHandler(async (req, _res, next) => {
  const token =
    req.cookies?.adminAccessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Not authenticated");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.ADMIN_ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Session expired or invalid, please log in again");
  }

  const admin = await Admin.findById(decoded._id);
  if (!admin) {
    throw new ApiError(401, "Admin no longer exists");
  }

  req.admin = admin;
  next();
});
