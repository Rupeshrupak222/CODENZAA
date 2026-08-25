import { Router } from "express";
import {
  getDashboardStats,
  getAllUsers,
  verifyUser,
  approveStudent,
  rejectStudent,
  verifyCompany,
  updateUser,
  setUserStatus,
  deleteUser,
  getAdminCertificates,
  issueCertificate,
  broadcastNotification,
  getAdminApplications,
  getAdminInternships,
  createAdminInternship,
  updateAdminInternship,
  deleteAdminInternship,
  getAssignmentDashboard,
  assignTaskToStudent,
} from "../controllers/adminController.js";
import {
  adminListBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController.js";
import { getAdminTasks, reviewTask } from "../controllers/taskController.js";
import {
  listDomainTasksAdmin,
  createDomainTask,
  updateDomainTask,
  deleteDomainTask,
} from "../controllers/domainTaskController.js";
import {
  updateSiteSettings,
  getAdminPayments,
  verifyPaymentAdmin,
  getAdminSettings,
  getPaymentSchedule,
  setStudentPaymentPlan,
  bulkLoadPaymentPlans,
} from "../controllers/paymentController.js";
import {
  getAdminCoursePayments,
  verifyCoursePaymentAdmin,
  getAdminPaymentHistory,
} from "../controllers/coursePaymentController.js";
import {
  sendOfferLetter,
  sendBulkOfferLetters,
} from "../controllers/offerLetterController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.use(protect, authorize("admin"));

router.get("/stats", getDashboardStats);
router.get("/users", getAllUsers);
router.patch("/users/:id/verify", verifyUser);
router.patch("/users/:id/approve", approveStudent);
router.patch("/users/:id/reject", rejectStudent);
router.patch("/users/:id", updateUser);
router.patch("/users/:id/status", setUserStatus);
router.delete("/users/:id", deleteUser);
router.patch("/companies/:id/verify", verifyCompany);

router.get("/certificates", getAdminCertificates);
router.post("/certificates", issueCertificate);
router.post("/notifications/broadcast", broadcastNotification);
router.get("/applications", getAdminApplications);
router.get("/internships", getAdminInternships);
router.post("/internships", createAdminInternship);
router.put("/internships/:id", updateAdminInternship);
router.delete("/internships/:id", deleteAdminInternship);

router.get("/blogs", adminListBlogs);
router.post("/blogs", createBlog);
router.put("/blogs/:id", updateBlog);
router.delete("/blogs/:id", deleteBlog);

router.get("/settings", getAdminSettings);
router.put("/settings", updateSiteSettings);
router.get("/payments", getAdminPayments);
router.patch("/payments/:id/verify", verifyPaymentAdmin);
router.get("/payment-schedule", getPaymentSchedule);
router.patch("/users/:id/payment-plan", setStudentPaymentPlan);
router.post("/payment-plans/bulk", bulkLoadPaymentPlans);

router.get("/tasks", getAdminTasks);
router.patch("/tasks/:id/review", reviewTask);

router.get("/course-payments", getAdminCoursePayments);
router.get("/course-payments/history", getAdminPaymentHistory);
router.patch("/course-payments/:id/verify", verifyCoursePaymentAdmin);

router.post("/offer-letter/send", sendOfferLetter);
router.post("/offer-letter/send-bulk", sendBulkOfferLetters);

// Test email endpoint
router.post("/test-email", async (req: import("express").Request, res: import("express").Response) => {
  const { sendEmail, isSmtpConfigured } = await import("../utils/email.js");
  const to = (req.body as { to?: string }).to || process.env.SMTP_USER || "";
  if (!isSmtpConfigured()) {
    res.json({ success: false, message: "SMTP not configured. Check SMTP_USER and SMTP_PASS in .env" });
    return;
  }
  try {
    await sendEmail(to, "Test Email from Codenza Admin", `<h2>✅ Email is working!</h2><p>If you received this, your SMTP configuration is correct.</p><p>Sent at: ${new Date().toLocaleString("en-IN")}</p>`);
    res.json({ success: true, message: `Test email sent to ${to}` });
  } catch (err) {
    res.json({ success: false, message: `Failed: ${(err as Error).message}` });
  }
});

router.get("/domain-tasks", listDomainTasksAdmin);
router.post("/domain-tasks", createDomainTask);
router.put("/domain-tasks/:id", updateDomainTask);
router.delete("/domain-tasks/:id", deleteDomainTask);

router.get("/assignment-dashboard", getAssignmentDashboard);
router.post("/assign-task", assignTaskToStudent);

export default router;
