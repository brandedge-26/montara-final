import { Router } from "express";
import {
  getProductReviews,
  upsertReview,
  deleteReview,
} from "../controllers/review.controller.js";
import { verifyJWT, attachUserIfPresent } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", attachUserIfPresent, getProductReviews);
router.post("/", verifyJWT, upsertReview);
router.delete("/:id", verifyJWT, deleteReview);

export default router;
