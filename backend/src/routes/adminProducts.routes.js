import { Router } from "express";
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/adminProducts.controller.js";
import { verifyAdminJWT } from "../middlewares/admin.middleware.js";
import { uploadProductImages } from "../middlewares/upload.middleware.js";

const router = Router();

router.get("/", verifyAdminJWT, getAllProducts);
router.post("/", verifyAdminJWT, uploadProductImages, createProduct);
router.patch("/:id", verifyAdminJWT, uploadProductImages, updateProduct);
router.delete("/:id", verifyAdminJWT, deleteProduct);

export default router;
