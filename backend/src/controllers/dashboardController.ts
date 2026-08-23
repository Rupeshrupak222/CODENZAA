import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { CourseProgress } from "../models/CourseProgress.js";
import { Course } from "../models/Course.js";
import { TaskSubmission } from "../models/TaskSubmission.js";
import { DomainTask } from "../models/DomainTask.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";

export const getStudentDashboard = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);

    const userId = req.user._id;
    const domainId = req.user.internshipDomain || req.user.selectedDomain;

    // Fetch all course progress for this user
    const courseProgressList = await CourseProgress.find({ user: userId }).populate("course");

    // Enrolled courses count
    const enrolledCourses = courseProgressList.length;

    // Completed courses (progress === 100 or completedAt exists)
    const completedCourses = courseProgressList.filter(
      (cp) => cp.completedAt || cp.progress >= 100
    ).length;

    // Total classes (sum of lessons across all enrolled courses)
    let totalClasses = 0;
    const courseProgressionData: { title: string; progress: number }[] = [];

    for (const cp of courseProgressList) {
      const course = cp.course as unknown as {
        title: string;
        lessons: unknown[];
        quizzes: unknown[];
      };
      if (course && course.lessons) {
        totalClasses += course.lessons.length;
      }
      courseProgressionData.push({
        title: course?.title || "Unknown",
        progress: cp.progress,
      });
    }

    // Attendance: completedLessons / totalClasses
    const totalCompletedLessons = courseProgressList.reduce(
      (sum, cp) => sum + (cp.completedLessons?.length || 0),
      0
    );
    const attendancePercent =
      totalClasses > 0
        ? Math.round((totalCompletedLessons / totalClasses) * 100)
        : 0;

    // Domain tasks & submissions
    const domainTasks = domainId
      ? await DomainTask.find({ domainId, isActive: true })
      : [];
    const pendingTasks = domainTasks.length;

    const submissions = await TaskSubmission.find({ user: userId });

    // Assignment stats
    const assignmentSubmitted = submissions.filter(
      (s) => s.status === "approved"
    ).length;
    const assignmentPending = submissions.filter(
      (s) => s.status === "pending"
    ).length;

    // Quiz stats (from course progress)
    const quizSubmitted = courseProgressList.filter(
      (cp) => cp.quizScore !== undefined && cp.quizScore !== null
    ).length;
    const quizPending = enrolledCourses - quizSubmitted;

    // Weekly attendance trend (last 7 days based on submission/progress activity)
    const now = new Date();
    const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const attendanceTrend: { day: string; value: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      // Count submissions on this day
      const daySubmissions = submissions.filter((s) => {
        const created = new Date(s.createdAt);
        return created >= dayStart && created <= dayEnd;
      }).length;

      const dayName = weekDays[dayStart.getDay() === 0 ? 6 : dayStart.getDay() - 1];
      // Normalize to percentage (max 100)
      attendanceTrend.push({
        day: dayName,
        value: Math.min(daySubmissions > 0 ? 100 : 0, 100),
      });
    }

    return sendSuccess(res, {
      enrolledCourses,
      totalClasses,
      attendancePercent,
      pendingTasks,
      completedCourses,
      attendanceTrend,
      courseProgression: courseProgressionData,
      learningActivity: {
        quizSubmitted,
        quizPending: Math.max(quizPending, 0),
        assignmentSubmitted,
        assignmentPending: Math.max(assignmentPending, 0),
      },
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return sendError(res, "Failed to fetch dashboard data", 500);
  }
};
