import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { Course } from "../models/Course.js";
import { CourseProgress } from "../models/CourseProgress.js";
import { CoursePayment } from "../models/CoursePayment.js";
import { Certificate } from "../models/Certificate.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";

export const getCourses = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { category, level, search } = req.query;
    const filter: Record<string, unknown> = { isPublished: true };
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (search) {
      filter.$or = [
        { title: new RegExp(search as string, "i") },
        { description: new RegExp(search as string, "i") },
      ];
    }
    const courses = await Course.find(filter).sort({ enrolledCount: -1 });
    return sendSuccess(res, courses);
  } catch {
    return sendError(res, "Failed to fetch courses", 500);
  }
};

export const getCourseById = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return sendError(res, "Course not found", 404);
    return sendSuccess(res, course);
  } catch {
    return sendError(res, "Failed to fetch course", 500);
  }
};

export const enrollCourse = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);
    const courseId = req.params.id;
    const existing = await CourseProgress.findOne({
      user: req.user._id,
      course: courseId,
    });
    if (existing) return sendSuccess(res, existing, "Already enrolled");

    // Registration is FREE for all courses — enrollment allowed without payment
    // Payment (₹99) is required separately after registration
    const progress = await CourseProgress.create({
      user: req.user._id,
      course: courseId,
    });
    await Course.findByIdAndUpdate(courseId, { $inc: { enrolledCount: 1 } });
    return sendSuccess(res, progress, "Enrolled", 201);
  } catch {
    return sendError(res, "Enrollment failed", 500);
  }
};

/**
 * Enroll by domain ID (string slug like "mern-stack", "data-analytics").
 * Auto-creates a Course document if one doesn't exist for this domainId.
 * Allows multiple enrollments — one per domain.
 */
export const enrollByDomain = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);
    const { domainId, title, description, category, duration, mode, highlights } = req.body;

    if (!domainId?.trim()) {
      return sendError(res, "domainId is required", 400);
    }

    // Find or create a Course document for this domain
    let course = await Course.findOne({ category: domainId });
    if (!course) {
      // Also try matching by exact title (fallback)
      course = await Course.findOne({ title: title || domainId });
    }
    if (!course) {
      // Create a Course record from domain data
      course = await Course.create({
        title: title || domainId,
        description: description || `Internship course: ${title || domainId}`,
        thumbnail: "/logo.jpeg",
        instructor: "Codenza Team",
        duration: duration || "4-6 weeks",
        level: "beginner",
        category: domainId, // Store domainId as category for lookup
        lessons: (highlights || []).map((h: string, i: number) => ({
          title: h,
          duration: 60,
          order: i,
        })),
        quizzes: [],
        isPublished: true,
        price: 99,
        isFree: false,
      });
    }

    // Check if already enrolled
    const existing = await CourseProgress.findOne({
      user: req.user._id,
      course: course._id,
    });
    if (existing) {
      return sendSuccess(res, { progress: existing, course }, "Already enrolled in this course");
    }

    // Create CourseProgress
    const progress = await CourseProgress.create({
      user: req.user._id,
      course: course._id,
    });

    // Increment enrolled count
    course.enrolledCount = (course.enrolledCount || 0) + 1;
    await course.save();

    // Also update user's primary domain if not set
    if (!req.user.internshipDomain && !req.user.selectedDomain) {
      req.user.internshipDomain = domainId;
      req.user.selectedDomain = domainId;
      await req.user.save();
    }

    return sendSuccess(res, { progress, course }, "Enrolled successfully", 201);
  } catch (err) {
    console.error("Enroll by domain error:", err);
    return sendError(res, "Enrollment failed", 500);
  }
};

/** Get all enrolled courses for the current user */
export const getMyEnrolledCourses = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);

    const progressList = await CourseProgress.find({ user: req.user._id })
      .populate("course", "title description category duration level thumbnail lessons quizzes enrolledCount")
      .sort({ createdAt: -1 });

    return sendSuccess(res, progressList);
  } catch {
    return sendError(res, "Failed to fetch enrolled courses", 500);
  }
};

export const updateProgress = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);
    const { lessonIndex, quizScore } = req.body;
    const course = await Course.findById(req.params.id);
    if (!course) return sendError(res, "Course not found", 404);

    let progress = await CourseProgress.findOne({
      user: req.user._id,
      course: course._id,
    });
    if (!progress) return sendError(res, "Not enrolled", 400);

    if (lessonIndex !== undefined && !progress.completedLessons.includes(lessonIndex)) {
      progress.completedLessons.push(lessonIndex);
    }
    if (quizScore !== undefined) progress.quizScore = quizScore;

    const total = course.lessons.length || 1;
    progress.progress = Math.round(
      (progress.completedLessons.length / total) * 100
    );

    if (progress.progress >= 100 && !progress.completedAt) {
      progress.completedAt = new Date();
      await Certificate.create({
        user: req.user._id,
        course: course._id,
        title: `${course.title} — Completion Certificate`,
      });
      req.user.xp += 100;
      await req.user.save();
    }

    await progress.save();
    return sendSuccess(res, progress);
  } catch {
    return sendError(res, "Progress update failed", 500);
  }
};
