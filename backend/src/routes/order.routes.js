import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} from "../controllers/order.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All order routes require a logged-in customer.
router.post("/", verifyJWT, createOrder);
router.get("/", verifyJWT, getMyOrders);
router.get("/:id", verifyJWT, getOrderById);
router.patch("/:id/cancel", verifyJWT, cancelOrder);

export default router;
