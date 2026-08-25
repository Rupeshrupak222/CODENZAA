import { Response } from "express";
import { AuthRequest } from "../middleware/auth.js";
import { sendSuccess, sendError } from "../utils/apiResponse.js";
import { User } from "../models/User.js";
import { sendOfferLetterEmail } from "../utils/email.js";

/**
 * Send offer letter to a single student via email.
 */
export const sendOfferLetter = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { studentId, email, name } = req.body;

    if (!studentId && !email) {
      return sendError(res, "studentId or email is required", 400);
    }

    let student;
    if (studentId) {
      student = await User.findById(studentId);
    } else {
      student = await User.findOne({ email: email.toLowerCase() });
    }

    if (!student) return sendError(res, "Student not found", 404);

    try {
      await sendOfferLetterEmail({
        to: student.email,
        name: student.name,
        domain: student.selectedDomain || student.internshipDomain,
      });
    } catch (emailErr) {
      console.error("Offer letter email error:", emailErr);
      return sendError(res, `Email sending failed: ${(emailErr as Error).message}`, 500);
    }

    // Mark offer letter as sent on user
    if (!student.badges.includes("offer_letter_sent")) {
      student.badges.push("offer_letter_sent");
      await student.save();
    }

    return sendSuccess(res, { sent: true, email: student.email }, "Offer letter sent!");
  } catch (err) {
    console.error("sendOfferLetter error:", err);
    return sendError(res, "Failed to send offer letter", 500);
  }
};

/**
 * Send offer letters to multiple students in bulk.
 */
export const sendBulkOfferLetters = async (
  req: AuthRequest,
  res: Response
): Promise<Response> => {
  try {
    const { studentIds } = req.body;

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return sendError(res, "studentIds array is required", 400);
    }

    const students = await User.find({
      _id: { $in: studentIds },
      role: "student",
      approvedByAdmin: true,
    });

    let sent = 0;
    const errors: string[] = [];

    for (const student of students) {
      try {
        await sendOfferLetterEmail({
          to: student.email,
          name: student.name,
          domain: student.selectedDomain || student.internshipDomain,
        });
        if (!student.badges.includes("offer_letter_sent")) {
          student.badges.push("offer_letter_sent");
          await student.save();
        }
        sent++;
      } catch {
        errors.push(student.email);
      }
    }

    return sendSuccess(
      res,
      { sent, failed: errors.length, errors },
      `Offer letters sent to ${sent} students`
    );
  } catch (err) {
    console.error("sendBulkOfferLetters error:", err);
    return sendError(res, "Bulk send failed", 500);
  }
};
