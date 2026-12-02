import { Router } from "express";
import {
  adminLogin,
  adminLogout,
  refreshAdminAccessToken,
  getCurrentAdmin,
  updateAdminProfile,
  updateNotificationPrefs,
  changeAdminPassword,
} from "../controllers/admin.controller.js";
import { verifyAdminJWT } from "../middlewares/admin.middleware.js";
import { authLimiter } from "../middlewares/rateLimit.middleware.js";

const router = Router();

// Public — no signup route on purpose, admins only come from the seed
// script (src/scripts/seedAdmin.js).
router.post("/login", authLimiter, adminLogin);
router.post("/refresh-token", refreshAdminAccessToken);

// Protected
router.post("/logout", verifyAdminJWT, adminLogout);
router.get("/me", verifyAdminJWT, getCurrentAdmin);
router.patch("/me", verifyAdminJWT, updateAdminProfile);
router.patch("/me/notification-prefs", verifyAdminJWT, updateNotificationPrefs);
router.patch("/me/password", verifyAdminJWT, changeAdminPassword);

export default router;
