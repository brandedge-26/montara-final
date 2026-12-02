import { Router } from "express";
import {
  getAllCustomers,
  deleteCustomer,
} from "../controllers/adminCustomers.controller.js";
import { verifyAdminJWT } from "../middlewares/admin.middleware.js";

const router = Router();

router.get("/", verifyAdminJWT, getAllCustomers);
router.delete("/:id", verifyAdminJWT, deleteCustomer);

export default router;
