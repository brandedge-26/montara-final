import { Router } from "express";
import {
  getAllPromoCodes,
  createPromoCode,
  updatePromoCode,
  deletePromoCode,
} from "../controllers/adminPromoCodes.controller.js";
import { verifyAdminJWT } from "../middlewares/admin.middleware.js";

const router = Router();

router.get("/", verifyAdminJWT, getAllPromoCodes);
router.post("/", verifyAdminJWT, createPromoCode);
router.patch("/:id", verifyAdminJWT, updatePromoCode);
router.delete("/:id", verifyAdminJWT, deletePromoCode);

export default router;
