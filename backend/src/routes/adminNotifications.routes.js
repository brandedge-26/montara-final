import { Router } from "express";
import {
  getAllNotifications,
  toggleRead,
  deleteNotification,
} from "../controllers/adminNotifications.controller.js";
import { verifyAdminJWT } from "../middlewares/admin.middleware.js";

const router = Router();

router.get("/", verifyAdminJWT, getAllNotifications);
router.patch("/:id/toggle-read", verifyAdminJWT, toggleRead);
router.delete("/:id", verifyAdminJWT, deleteNotification);

export default router;
