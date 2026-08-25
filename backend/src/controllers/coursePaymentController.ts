import { Response } from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { AuthRequest } from "../middleware/auth.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";
import { Course } from "../models/Course.js";
import { CoursePayment } from "../models/CoursePayment.js";
import { CourseProgress } from "../models/CourseProgress.js";

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

/**
 * Get payment status for all courses the user is enrolled in.
 * Shows which courses are paid/unpaid/pending.
 */
export const getMyCoursePayments = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);

    // Get user's enrolled courses via CourseProgress
    const enrollments = await CourseProgress.find({ user: req.user._id }).populate(
      "course",
      "title description category price isFree thumbnail duration level"
    );

    // Also check if user has internshipDomain/selectedDomain but no CourseProgress
    // If user has a domain set but no corresponding CourseProgress, create one
    const userDomains = [...new Set([req.user.internshipDomain, req.user.selectedDomain].filter(Boolean))];
    for (const domainId of userDomains) {
      if (!domainId) continue;
      // Check if any enrolled course matches this domain (category = domainId)
      const alreadyHas = enrollments.some(
        (e) => (e.course as any)?.category === domainId
      );
      if (!alreadyHas) {
        // Find or create the Course for this domain
        let course = await Course.findOne({ category: domainId });
        if (!course) {
          course = await Course.create({
            title: domainId,
            description: `Internship course: ${domainId}`,
            thumbnail: "/logo.jpeg",
            instructor: "Codenza Team",
            duration: "4-6 weeks",
            level: "beginner",
            category: domainId,
            lessons: [],
            quizzes: [],
            isPublished: true,
            price: 99,
            isFree: false,
          });
        }
        // Create CourseProgress (use findOneAndUpdate with upsert to avoid duplicate key error)
        await CourseProgress.findOneAndUpdate(
          { user: req.user._id, course: course._id },
          { user: req.user._id, course: course._id },
          { upsert: true, new: true }
        );
      }
    }

    // Re-fetch enrollments after possible auto-creation
    const finalEnrollments = await CourseProgress.find({ user: req.user._id }).populate(
      "course",
      "title description category price isFree thumbnail duration level"
    );

    if (finalEnrollments.length === 0) {
      return sendSuccess(res, []);
    }

    // Get user's payment records for courses
    const payments = await CoursePayment.find({ user: req.user._id });
    const paymentMap = new Map(
      payments.map((p) => [p.course.toString(), p])
    );

    const result = finalEnrollments
      .filter((e) => e.course) // filter out null populated courses
      .map((enrollment) => {
        const course = enrollment.course as unknown as {
          _id: { toString: () => string };
          title: string;
          description: string;
          category: string;
          thumbnail: string;
          duration: string;
          level: string;
          price: number;
          isFree: boolean;
        };
        const payment = paymentMap.get(course._id.toString());
        // Default price for internship courses is ₹99 if not explicitly set
        const coursePrice = course.price > 0 ? course.price : 99;
        return {
          courseId: course._id,
          title: course.title,
          description: course.description,
          category: course.category,
          thumbnail: course.thumbnail,
          duration: course.duration,
          level: course.level,
          price: coursePrice,
          isFree: false, // All enrolled courses require payment
          isEnrolled: true,
          paymentStatus: payment?.status || "unpaid",
          paymentId: payment?._id || null,
          paidAt: payment?.createdAt || null,
          verifiedAt: payment?.verifiedAt || null,
        };
      });

    return sendSuccess(res, result);
  } catch (err) {
    console.error("getMyCoursePayments error:", err);
    return sendError(res, `Failed to fetch course payment status: ${(err as Error)?.message || "Unknown error"}`, 500);
  }
};

/**
 * Create a payment order for a specific course.
 */
export const createCoursePaymentOrder = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);
    const { courseId } = req.body;

    if (!courseId) return sendError(res, "courseId is required", 400);

    const course = await Course.findById(courseId);
    if (!course) return sendError(res, "Course not found", 404);

    if (course.isFree || course.price <= 0) {
      return sendError(res, "This course is free. No payment needed.", 400);
    }

    // Check if already paid
    const existing = await CoursePayment.findOne({
      user: req.user._id,
      course: courseId,
    });
    if (existing && (existing.status === "paid" || existing.status === "verified")) {
      return sendError(res, "You have already paid for this course", 400);
    }

    const amount = course.price;
    const amountPaise = amount * 100;
    const razorpay = getRazorpay();
    const keyId = process.env.RAZORPAY_KEY_ID;
    let orderId: string;
    let manualMode = false;

    if (razorpay && keyId) {
      try {
        const order = await razorpay.orders.create({
          amount: amountPaise,
          currency: "INR",
          receipt: `course_${courseId}_${req.user._id}_${Date.now()}`,
          notes: {
            userId: req.user._id.toString(),
            courseId: courseId,
            courseName: course.title,
          },
        });
        orderId = order.id;
      } catch (rzpErr) {
        console.warn("Razorpay order creation failed:", rzpErr);
        orderId = `rzp_local_course_${Date.now()}`;
      }
    } else {
      orderId = `manual_course_${Date.now()}`;
      manualMode = !keyId;
    }

    // Upsert — if a rejected or unpaid record exists, update it
    const payment = await CoursePayment.findOneAndUpdate(
      { user: req.user._id, course: courseId },
      {
        amount,
        currency: "INR",
        status: "unpaid",
        razorpayOrderId: orderId,
        razorpayPaymentId: undefined,
        razorpaySignature: undefined,
        verifiedBy: undefined,
        verifiedAt: undefined,
        adminNote: undefined,
        metadata: undefined,
      },
      { upsert: true, new: true }
    );

    return sendSuccess(res, {
      orderId,
      amount,
      currency: "INR",
      courseId,
      courseName: course.title,
      paymentId: payment._id,
      keyId: process.env.RAZORPAY_KEY_ID || null,
      manualMode,
    });
  } catch (err) {
    console.error("createCoursePaymentOrder error:", err);
    return sendError(res, "Could not create payment order", 500);
  }
};

/**
 * Confirm Razorpay payment for a course.
 */
export const confirmCoursePayment = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentId,
    } = req.body;

    const payment = await CoursePayment.findOne({
      _id: paymentId,
      user: req.user._id,
    });
    if (!payment) return sendError(res, "Payment record not found", 404);

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (secret && razorpay_signature) {
      const body = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expected = crypto
        .createHmac("sha256", secret)
        .update(body)
        .digest("hex");
      if (expected !== razorpay_signature) {
        return sendError(res, "Invalid payment signature", 400);
      }
    }

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.razorpaySignature = razorpay_signature;
    payment.status = "paid";
    await payment.save();

    return sendSuccess(
      res,
      { payment },
      "Payment received. Admin will verify shortly."
    );
  } catch {
    return sendError(res, "Payment confirmation failed", 500);
  }
};

/**
 * Submit manual payment proof for a course (UPI/screenshot).
 */
export const submitCourseManualProof = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);
    const { paymentId, transactionId, note } = req.body;
    const file = req.file as { filename: string } | undefined;

    if (!paymentId || !transactionId?.trim()) {
      return sendError(res, "Payment ID and transaction ID are required", 400);
    }

    const payment = await CoursePayment.findOne({
      _id: paymentId,
      user: req.user._id,
    });
    if (!payment) return sendError(res, "Payment not found", 404);

    const proofPath = file ? `/uploads/payments/${file.filename}` : undefined;

    payment.metadata = {
      ...payment.metadata,
      manualTransactionId: transactionId.trim(),
      studentNote: note,
      proofUrl: proofPath,
      submittedAt: new Date(),
    };
    payment.status = "paid";
    await payment.save();

    return sendSuccess(res, null, "Proof submitted. Admin will verify your payment.");
  } catch {
    return sendError(res, "Failed to submit proof", 500);
  }
};

/**
 * Admin: Get all course payments (filterable).
 */
export const getAdminCoursePayments = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { status, courseId } = req.query;
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (courseId) filter.course = courseId;

    const payments = await CoursePayment.find(filter)
      .populate("user", "name email phone selectedDomain")
      .populate("course", "title category price")
      .populate("verifiedBy", "name")
      .sort({ createdAt: -1 })
      .limit(200);

    return sendSuccess(res, payments);
  } catch {
    return sendError(res, "Failed to fetch course payments", 500);
  }
};

/**
 * Admin: Verify (approve/reject) a course payment.
 */
export const verifyCoursePaymentAdmin = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { action, adminNote } = req.body;
    const payment = await CoursePayment.findById(req.params.id);
    if (!payment) return sendError(res, "Payment not found", 404);

    if (action === "approve") {
      payment.status = "verified";
      payment.verifiedAt = new Date();
      payment.verifiedBy = req.user?._id;
      payment.adminNote = adminNote;
      await payment.save();

      // Auto-enroll user into the course if not already enrolled
      const existing = await CourseProgress.findOne({
        user: payment.user,
        course: payment.course,
      });
      if (!existing) {
        await CourseProgress.create({
          user: payment.user,
          course: payment.course,
        });
        await Course.findByIdAndUpdate(payment.course, {
          $inc: { enrolledCount: 1 },
        });
      }

      return sendSuccess(res, payment, "Course payment approved. Student enrolled.");
    }

    if (action === "reject") {
      payment.status = "rejected";
      payment.adminNote = adminNote;
      payment.verifiedBy = req.user?._id;
      payment.verifiedAt = new Date();
      await payment.save();
      return sendSuccess(res, payment, "Course payment rejected");
    }

    return sendError(res, "Invalid action. Use 'approve' or 'reject'.", 400);
  } catch {
    return sendError(res, "Verification failed", 500);
  }
};

/**
 * Admin: Get payment history grouped by students.
 * Returns list of students who have any payment records, with their course-wise breakdown.
 */
export const getAdminPaymentHistory = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { search } = req.query;

    // Get all course payments with user and course info
    const payments = await CoursePayment.find()
      .populate("user", "name email phone selectedDomain internshipDomain avatar profilePhoto college")
      .populate("course", "title category duration price")
      .sort({ createdAt: -1 });

    // Group by user
    const userMap = new Map<string, {
      user: any;
      payments: any[];
      totalPaid: number;
      courseCount: number;
    }>();

    for (const payment of payments) {
      if (!payment.user) continue;
      const userId = (payment.user as any)._id.toString();

      if (!userMap.has(userId)) {
        userMap.set(userId, {
          user: payment.user,
          payments: [],
          totalPaid: 0,
          courseCount: 0,
        });
      }

      const entry = userMap.get(userId)!;
      entry.payments.push({
        _id: payment._id,
        course: payment.course,
        amount: payment.amount,
        status: payment.status,
        createdAt: payment.createdAt,
        verifiedAt: payment.verifiedAt,
        metadata: payment.metadata,
      });

      if (payment.status === "paid" || payment.status === "verified") {
        entry.totalPaid += payment.amount;
      }
      entry.courseCount++;
    }

    let result = Array.from(userMap.values());

    // Filter by search query (name or email)
    if (search) {
      const q = (search as string).toLowerCase();
      result = result.filter(
        (r) =>
          r.user.name?.toLowerCase().includes(q) ||
          r.user.email?.toLowerCase().includes(q)
      );
    }

    // Sort by most recent payment
    result.sort((a, b) => {
      const aDate = a.payments[0]?.createdAt || 0;
      const bDate = b.payments[0]?.createdAt || 0;
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    });

    return sendSuccess(res, result);
  } catch (err) {
    console.error("getAdminPaymentHistory error:", err);
    return sendError(res, "Failed to fetch payment history", 500);
  }
};
