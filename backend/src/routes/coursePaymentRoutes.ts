import { Router } from "express";
import {
  getMyCoursePayments,
  createCoursePaymentOrder,
  confirmCoursePayment,
  submitCourseManualProof,
  getAdminCoursePayments,
  verifyCoursePaymentAdmin,
} from "../controllers/coursePaymentController.js";
import { protect, authorize } from "../middleware/auth.js";
import { uploadPaymentProof } from "../middleware/uploadPaymentProof.js";

const router = Router();

// Student routes
router.get("/my-courses", protect, getMyCoursePayments);
router.post("/create-order", protect, authorize("student"), createCoursePaymentOrder);
router.post("/confirm", protect, confirmCoursePayment);
router.post(
  "/manual-proof",
  protect,
  uploadPaymentProof.single("proof"),
  submitCourseManualProof
);

// Admin routes
router.get("/admin/all", protect, authorize("admin"), getAdminCoursePayments);
router.patch("/admin/:id/verify", protect, authorize("admin"), verifyCoursePaymentAdmin);

export default router;
