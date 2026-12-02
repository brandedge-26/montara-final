import { Router } from "express";
import {
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/adminOrders.controller.js";
import { verifyAdminJWT } from "../middlewares/admin.middleware.js";

const router = Router();

router.get("/", verifyAdminJWT, getAllOrders);
router.patch("/:id/status", verifyAdminJWT, updateOrderStatus);
router.delete("/:id", verifyAdminJWT, deleteOrder);

export default router;
