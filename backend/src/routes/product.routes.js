import { Router } from "express";
import { getActiveProducts, getProductBySlug } from "../controllers/product.controller.js";

const router = Router();

router.get("/", getActiveProducts);
router.get("/:slug", getProductBySlug);

export default router;
