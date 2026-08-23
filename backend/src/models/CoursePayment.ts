import mongoose, { Document, Schema } from "mongoose";

export type CoursePaymentStatus = "unpaid" | "paid" | "verified" | "rejected";

export interface ICoursePayment extends Document {
  user: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  status: CoursePaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  /** Admin verification */
  verifiedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  adminNote?: string;
  /** Manual proof details */
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const coursePaymentSchema = new Schema<ICoursePayment>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["unpaid", "paid", "verified", "rejected"],
      default: "unpaid",
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
    verifiedAt: Date,
    adminNote: String,
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true }
);

// One payment record per user per course
coursePaymentSchema.index({ user: 1, course: 1 }, { unique: true });
coursePaymentSchema.index({ status: 1, createdAt: -1 });

export const CoursePayment = mongoose.model<ICoursePayment>(
  "CoursePayment",
  coursePaymentSchema
);
