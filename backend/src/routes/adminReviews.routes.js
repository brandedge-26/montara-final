import { Router } from "express";
import {
  getAllReviews,
  updateReview,
  deleteReview,
} from "../controllers/adminReviews.controller.js";
import { verifyAdminJWT } from "../middlewares/admin.middleware.js";

const router = Router();

router.get("/", verifyAdminJWT, getAllReviews);
router.patch("/:id", verifyAdminJWT, updateReview);
router.delete("/:id", verifyAdminJWT, deleteReview);

export default router;
