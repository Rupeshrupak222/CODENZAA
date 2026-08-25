import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { DomainTask } from "../models/DomainTask.js";
import { User } from "../models/User.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";
import { sendTaskAssignmentEmail } from "../utils/email.js";

export const listDomainTasksAdmin = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { domainId } = req.query;
    const filter: Record<string, unknown> = {};
    if (domainId) filter.domainId = domainId;

    const tasks = await DomainTask.find(filter).sort({ domainId: 1, sortOrder: 1, weekNumber: 1 });
    return sendSuccess(res, tasks);
  } catch {
    return sendError(res, "Failed to load domain tasks", 500);
  }
};

export const createDomainTask = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { domainId, weekNumber, title, description, dueDate, feeAmount, sortOrder, isActive, notifyStudents } =
      req.body;
    if (!domainId?.trim() || !weekNumber?.trim() || !title?.trim()) {
      return sendError(res, "Domain, week, and title are required", 400);
    }

    const task = await DomainTask.create({
      domainId: domainId.trim(),
      weekNumber: weekNumber.trim(),
      title: title.trim(),
      description: description?.trim() || "",
      dueDate: dueDate ? new Date(dueDate) : undefined,
      feeAmount: feeAmount != null ? Number(feeAmount) : undefined,
      sortOrder: sortOrder != null ? Number(sortOrder) : 0,
      isActive: isActive !== false,
    });

    // Send task email with PDF to all students in this domain (if notifyStudents is true)
    if (notifyStudents !== false) {
      const students = await User.find({
        role: "student",
        approvedByAdmin: true,
        $or: [
          { selectedDomain: domainId.trim() },
          { internshipDomain: domainId.trim() },
        ],
      }).select("name email selectedDomain internshipDomain");

      // Send emails in background (don't block response)
      const deadline = dueDate
        ? new Date(dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
        : undefined;

      for (const student of students) {
        sendTaskAssignmentEmail({
          to: student.email,
          studentName: student.name,
          domain: domainId.trim(),
          weekNumber: weekNumber.trim(),
          taskTitle: title.trim(),
          taskDescription: description?.trim() || "Complete the assigned task as per instructions.",
          deadline,
        }).catch((err) => {
          console.error(`Failed to send task email to ${student.email}:`, err);
        });
      }

      return sendSuccess(res, { task, notifiedStudents: students.length }, "Domain task created & students notified");
    }

    return sendSuccess(res, task, "Domain task created");
  } catch {
    return sendError(res, "Could not create task", 500);
  }
};

export const updateDomainTask = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const task = await DomainTask.findById(req.params.id);
    if (!task) return sendError(res, "Task not found", 404);

    const fields = [
      "domainId",
      "weekNumber",
      "title",
      "description",
      "dueDate",
      "feeAmount",
      "sortOrder",
      "isActive",
    ] as const;

    for (const key of fields) {
      if (req.body[key] !== undefined) {
        if (key === "dueDate") {
          task.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : undefined;
        } else if (key === "feeAmount" || key === "sortOrder") {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (task as any)[key] = Number(req.body[key]);
        } else if (key === "isActive") {
          task.isActive = Boolean(req.body.isActive);
        } else {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (task as any)[key] = String(req.body[key]).trim();
        }
      }
    }

    await task.save();
    return sendSuccess(res, task, "Domain task updated");
  } catch {
    return sendError(res, "Update failed", 500);
  }
};

export const deleteDomainTask = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const task = await DomainTask.findByIdAndDelete(req.params.id);
    if (!task) return sendError(res, "Task not found", 404);
    return sendSuccess(res, null, "Domain task deleted");
  } catch {
    return sendError(res, "Delete failed", 500);
  }
};

export const listDomainTasksForStudent = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);
    const domainId =
      (req.query.domainId as string) ||
      req.user.internshipDomain ||
      req.user.selectedDomain;

    if (!domainId) {
      return sendSuccess(res, { tasks: [], domainId: null });
    }

    const tasks = await DomainTask.find({ domainId, isActive: true }).sort({
      sortOrder: 1,
      weekNumber: 1,
    });

    return sendSuccess(res, { tasks, domainId });
  } catch {
    return sendError(res, "Failed to load tasks", 500);
  }
};

/** Get domain tasks for ALL enrolled courses of the user */
export const listAllEnrolledDomainTasks = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    if (!req.user) return sendError(res, "Unauthorized", 401);

    const { CourseProgress } = await import("../models/CourseProgress.js");

    // Get all enrolled courses
    const progressList = await CourseProgress.find({ user: req.user._id }).populate(
      "course",
      "title category duration"
    );

    // Extract domainIds from enrolled courses (category field stores domainId)
    const enrolledDomains: { domainId: string; title: string; duration: string }[] = [];
    for (const prog of progressList) {
      const course = prog.course as unknown as { category?: string; title?: string; duration?: string };
      if (course?.category) {
        enrolledDomains.push({
          domainId: course.category,
          title: course.title || course.category,
          duration: course.duration || "4-6 weeks",
        });
      }
    }

    // If user has no enrollments, fallback to primary domain
    if (enrolledDomains.length === 0) {
      const fallbackDomain = req.user.internshipDomain || req.user.selectedDomain;
      if (fallbackDomain) {
        enrolledDomains.push({ domainId: fallbackDomain, title: fallbackDomain, duration: "6 weeks" });
      }
    }

    // Fetch tasks for all enrolled domains
    const domainIds = enrolledDomains.map((d) => d.domainId);
    const allTasks = await DomainTask.find({ domainId: { $in: domainIds }, isActive: true }).sort({
      domainId: 1,
      sortOrder: 1,
      weekNumber: 1,
    });

    // Group tasks by domainId
    const tasksByDomain: Record<string, unknown[]> = {};
    for (const task of allTasks) {
      if (!tasksByDomain[task.domainId]) tasksByDomain[task.domainId] = [];
      tasksByDomain[task.domainId].push(task);
    }

    return sendSuccess(res, {
      enrolledDomains,
      tasksByDomain,
    });
  } catch {
    return sendError(res, "Failed to load tasks", 500);
  }
};
