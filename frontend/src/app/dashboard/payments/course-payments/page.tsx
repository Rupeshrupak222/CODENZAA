"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Lock,
  Shield,
  Sparkles,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface CoursePaymentItem {
  courseId: string;
  title: string;
  description: string;
  category: string;
  thumbnail: string;
  duration: string;
  level: string;
  price: number;
  isFree: boolean;
  isEnrolled: boolean;
  paymentStatus: "free" | "unpaid" | "paid" | "verified" | "rejected";
  paymentId: string | null;
  paidAt: string | null;
  verifiedAt: string | null;
}

export default function CoursePaymentsPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [courses, setCourses] = useState<CoursePaymentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingCourse, setPayingCourse] = useState<string | null>(null);
  const [manualProofCourse, setManualProofCourse] = useState<string | null>(null);
  const [pendingPaymentId, setPendingPaymentId] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [note, setNote] = useState("");

  const fetchCourses = useCallback(async () => {
    try {
      const { data } = await api.get("/users/course-payments");
      if (data.success) setCourses(data.data);
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Failed to load course payments";
      console.error("Course payments error:", msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const loadRazorpay = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Razorpay"));
      document.body.appendChild(script);
    });

  const handlePay = async (courseId: string, courseName: string) => {
    setPayingCourse(courseId);
    try {
      const { data: orderRes } = await api.post("/users/course-payments/create-order", {
        courseId,
      });
      if (!orderRes.success) {
        toast.error(orderRes.message || "Could not create order");
        return;
      }

      const { orderId, amount, keyId, manualMode, paymentId, currency } = orderRes.data;

      if (manualMode || !keyId) {
        setPendingPaymentId(paymentId);
        setManualProofCourse(courseId);
        toast.info("Pay via UPI, then submit proof below.");
        return;
      }

      await loadRazorpay();

      const options: Record<string, unknown> = {
        key: keyId,
        amount: amount * 100,
        currency: currency || "INR",
        name: "Codenza",
        description: `Course Payment: ${courseName}`,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: { color: "#2563eb" },
        handler: async (response: {
          razorpay_order_id?: string;
          razorpay_payment_id: string;
          razorpay_signature?: string;
        }) => {
          try {
            await api.post("/users/course-payments/confirm", {
              paymentId,
              razorpay_order_id: response.razorpay_order_id || orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature || "",
            });
            toast.success("Payment successful! Admin will verify shortly.");
            await fetchCourses();
          } catch {
            toast.error("Payment confirmation failed. Contact support.");
          }
        },
        modal: {
          ondismiss: () => {
            toast.info("Payment cancelled");
          },
        },
      };

      if (orderId && !orderId.startsWith("rzp_local_") && !orderId.startsWith("manual_")) {
        options.order_id = orderId;
      }

      const rzp = new window.Razorpay!(options);
      rzp.open();
    } catch {
      toast.error("Payment failed. Try again.");
    } finally {
      setPayingCourse(null);
    }
  };

  const handleManualProof = async () => {
    if (!pendingPaymentId || !transactionId.trim()) {
      toast.error("Enter transaction / UPI reference ID");
      return;
    }
    setPayingCourse(manualProofCourse);
    try {
      const form = new FormData();
      form.append("paymentId", pendingPaymentId);
      form.append("transactionId", transactionId.trim());
      if (note) form.append("note", note);
      if (proofFile) form.append("proof", proofFile);

      await api.post("/users/course-payments/manual-proof", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Proof submitted! Admin will verify.");
      setManualProofCourse(null);
      setPendingPaymentId(null);
      setTransactionId("");
      setNote("");
      setProofFile(null);
      await fetchCourses();
    } catch {
      toast.error("Failed to submit proof");
    } finally {
      setPayingCourse(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const paidCourses = courses.filter(
    (c) => c.paymentStatus === "verified" || c.paymentStatus === "free"
  );
  const pendingCourses = courses.filter((c) => c.paymentStatus === "paid");
  const unpaidCourses = courses.filter(
    (c) => c.paymentStatus === "unpaid" || c.paymentStatus === "rejected"
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 px-2 sm:px-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => router.push("/dashboard/payments")}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition mb-3 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Payments</span>
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-blue-600" /> Course Payments
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Pay for individual courses. Track which courses are paid and which are pending.
        </p>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-3 gap-4"
      >
        <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-center">
          <p className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">
            Paid / Free
          </p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{paidCourses.length}</p>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-100 p-4 text-center">
          <p className="text-[10px] uppercase font-bold text-amber-500 tracking-wider">
            Pending Verification
          </p>
          <p className="text-2xl font-black text-amber-700 mt-1">{pendingCourses.length}</p>
        </div>
        <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-center">
          <p className="text-[10px] uppercase font-bold text-red-500 tracking-wider">
            Payment Due
          </p>
          <p className="text-2xl font-black text-red-700 mt-1">{unpaidCourses.length}</p>
        </div>
      </motion.div>

      {/* Manual Proof Form (shown when UPI mode) */}
      {manualProofCourse && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-violet-200 bg-violet-50 p-6 shadow-sm space-y-3"
        >
          <h3 className="text-sm font-bold text-violet-800">
            Submit Payment Proof for:{" "}
            {courses.find((c) => c.courseId === manualProofCourse)?.title}
          </h3>
          <p className="text-xs text-violet-600">
            Pay via UPI, then upload screenshot and enter transaction ID.
          </p>
          <Input
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
          />
          <Input
            placeholder="Transaction ID / UPI reference"
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
          />
          <Input
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex gap-2">
            <Button onClick={handleManualProof} disabled={!!payingCourse}>
              {payingCourse ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Proof"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setManualProofCourse(null);
                setPendingPaymentId(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </motion.div>
      )}

      {/* Courses List */}
      {courses.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          No courses available yet.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Unpaid Courses */}
          {unpaidCourses.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <IndianRupee className="h-4 w-4 text-red-500" /> Payment Required
              </h2>
              <div className="space-y-3">
                {unpaidCourses.map((course) => (
                  <CoursePaymentCard
                    key={course.courseId}
                    course={course}
                    onPay={() => handlePay(course.courseId, course.title)}
                    paying={payingCourse === course.courseId}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Pending Verification */}
          {pendingCourses.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-500" /> Pending Admin Verification
              </h2>
              <div className="space-y-3">
                {pendingCourses.map((course) => (
                  <CoursePaymentCard key={course.courseId} course={course} />
                ))}
              </div>
            </div>
          )}

          {/* Paid/Free Courses */}
          {paidCourses.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Paid / Free Access
              </h2>
              <div className="space-y-3">
                {paidCourses.map((course) => (
                  <CoursePaymentCard key={course.courseId} course={course} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Security footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex items-center justify-center gap-2 text-xs text-slate-400 py-4"
      >
        <Shield className="h-4 w-4" />
        <span>All payments are 256-bit SSL encrypted and processed securely</span>
      </motion.div>
    </div>
  );
}

/* =================== COURSE PAYMENT CARD =================== */
function CoursePaymentCard({
  course,
  onPay,
  paying,
}: {
  course: CoursePaymentItem;
  onPay?: () => void;
  paying?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm hover:shadow-md transition">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center">
          <BookOpen className="h-6 w-6 text-blue-600" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">{course.title}</h4>
          <p className="text-xs text-slate-500">
            {course.category} • {course.duration} • {course.level}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Price */}
        <div className="text-right">
          {course.isFree ? (
            <span className="text-sm font-bold text-emerald-600 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> FREE
            </span>
          ) : (
            <span className="text-sm font-bold text-slate-900">
              ₹{course.price}
            </span>
          )}
        </div>

        {/* Status Badge */}
        <div>
          {course.paymentStatus === "free" || course.paymentStatus === "verified" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              {course.paymentStatus === "free" ? "Free" : "Paid ✓"}
            </span>
          ) : course.paymentStatus === "paid" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-200">
              <Clock className="h-3 w-3" /> Pending
            </span>
          ) : course.paymentStatus === "rejected" ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-600 border border-red-200">
              Rejected
            </span>
          ) : null}
        </div>

        {/* Pay Button */}
        {onPay && (course.paymentStatus === "unpaid" || course.paymentStatus === "rejected") && (
          <Button
            size="sm"
            onClick={onPay}
            disabled={paying}
            className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold rounded-lg shadow"
          >
            {paying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <IndianRupee className="h-3 w-3 mr-1" /> Pay ₹{course.price}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
