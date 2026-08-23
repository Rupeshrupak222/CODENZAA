"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  IndianRupee,
  Loader2,
  Lock,
  Receipt,
  Shield,
  Sparkles,
  Wallet,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";
import Link from "next/link";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface PaymentStatus {
  registrationPaymentStatus: string;
  taskPaymentStatus: string;
  paymentDueDate: string | null;
  fees: {
    total: number;
    registrationFee: number;
    taskFee: number;
    regPercent: number;
    taskPercent: number;
    payAtTaskOnly: boolean;
    customFeeApplied?: boolean;
    razorpayEnabled?: boolean;
  };
  payAtTaskOnly: boolean;
}

interface PaymentHistory {
  _id: string;
  amount: number;
  currency: string;
  phase: string;
  status: string;
  verificationStatus: string;
  createdAt: string;
}

export default function PaymentsPage() {
  const { user } = useAuthStore();
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const [history, setHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statusRes, historyRes] = await Promise.all([
          api.get("/payments/my-status"),
          api.get("/payments/my-history").catch(() => ({ data: { success: false, data: [] } })),
        ]);
        if (statusRes.data.success) setStatus(statusRes.data.data);
        if (historyRes.data.success) setHistory(historyRes.data.data || []);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  const handlePay = async (phase: "registration" | "task") => {
    setPaying(true);
    try {
      const { data: orderRes } = await api.post("/payments/create-order", { phase });
      if (!orderRes.success) {
        toast.error(orderRes.message || "Could not create order");
        return;
      }

      const { orderId, amount, keyId, currency, paymentId } = orderRes.data;

      if (!keyId) {
        toast.error("Payment gateway not configured. Contact admin.");
        return;
      }

      await loadRazorpay();

      const options: Record<string, unknown> = {
        key: keyId,
        amount: amount * 100,
        currency: currency || "INR",
        name: "Codenza",
        description: phase === "registration"
          ? "Course Registration Fee"
          : "Internship Task Submission Fee",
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
            await api.post("/payments/confirm", {
              paymentId,
              razorpay_order_id: response.razorpay_order_id || orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature || "",
            });
            toast.success("Payment successful! Verifying...");
            const { data } = await api.get("/payments/my-status");
            if (data.success) setStatus(data.data);
            const histRes = await api.get("/payments/my-history").catch(() => ({ data: { success: false, data: [] } }));
            if (histRes.data.success) setHistory(histRes.data.data || []);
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

      // Add order_id only if it's a real Razorpay order
      if (orderId && !orderId.startsWith("rzp_local_") && !orderId.startsWith("manual_")) {
        options.order_id = orderId;
      }

      const rzp = new window.Razorpay!(options);
      rzp.open();
    } catch {
      toast.error("Payment failed. Try again.");
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!status) {
    return (
      <div className="text-center py-16 text-slate-500">
        Unable to load payment info. Please try again.
      </div>
    );
  }

  const regStatus = status.registrationPaymentStatus;
  const taskStatus = status.taskPaymentStatus;
  const regFee = status.fees.registrationFee;
  const taskFee = status.fees.taskFee;
  const totalFee = status.fees.total;
  const payAtTaskOnly = status.payAtTaskOnly;

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-2 sm:px-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Wallet className="h-6 w-6 text-blue-600" /> Payments
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your course payments securely via Razorpay
        </p>
      </motion.div>

      {/* Course-wise Payments Link */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.03 }}
      >
        <Link href="/dashboard/payments/course-payments">
          <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 p-5 shadow-sm hover:shadow-md transition cursor-pointer flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-blue-800">Course-wise Payments</h3>
                <p className="text-xs text-blue-600">View and pay for individual courses separately</p>
              </div>
            </div>
            <Button
              size="sm"
              className="text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow"
            >
              <IndianRupee className="h-3.5 w-3.5 mr-1" /> Pay Now
            </Button>
          </div>
        </Link>
      </motion.div>

      {/* Payment Overview Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-slate-800">Fee Summary</h2>
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
            <Lock className="h-3 w-3" /> Secured by Razorpay
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-blue-500 tracking-wider">Total Program Fee</p>
            <p className="text-2xl font-black text-blue-700 mt-1">₹{totalFee.toLocaleString("en-IN")}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">Registration</p>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              {payAtTaskOnly ? "FREE" : `₹${regFee.toLocaleString("en-IN")}`}
            </p>
          </div>
          <div className="rounded-xl bg-purple-50 border border-purple-100 p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-purple-500 tracking-wider">Task Fee</p>
            <p className="text-2xl font-black text-purple-700 mt-1">₹{taskFee.toLocaleString("en-IN")}</p>
            {status.fees.customFeeApplied && (
              <p className="text-[10px] text-purple-500 mt-0.5">Custom amount set by admin</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Payment Actions */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Registration Payment */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Registration Fee</h3>
              <p className="text-xs text-slate-500">
                {payAtTaskOnly ? "Free — no payment needed" : `₹${regFee}`}
              </p>
            </div>
          </div>

          <PaymentStatusBadge status={regStatus} isFree={payAtTaskOnly || regFee === 0} />

          {!payAtTaskOnly && regFee > 0 && regStatus === "unpaid" && (
            <Button
              onClick={() => handlePay("registration")}
              disabled={paying}
              className="w-full mt-4 h-11 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold rounded-xl shadow-md"
            >
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <IndianRupee className="h-4 w-4 mr-1" /> Pay ₹{regFee} Now
                </>
              )}
            </Button>
          )}
        </motion.div>

        {/* Task Payment */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Receipt className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Task Submission Fee</h3>
              <p className="text-xs text-slate-500">₹{taskFee} — pay when submitting task</p>
            </div>
          </div>

          <PaymentStatusBadge status={taskStatus} />

          {taskStatus === "paid" && (
            <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-3">
              <p className="text-xs text-blue-700 font-medium">
                ✅ This course payment is under verification. Want to pay for another course?
              </p>
              <Link href="/dashboard/payments/course-payments">
                <Button
                  size="sm"
                  className="mt-2 text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  <BookOpen className="h-3.5 w-3.5 mr-1" /> Pay for Other Courses
                </Button>
              </Link>
            </div>
          )}

          {status.paymentDueDate && taskStatus === "unpaid" && (
            <p className="text-xs text-amber-600 font-semibold mt-2 flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Due: {new Date(status.paymentDueDate).toLocaleDateString("en-IN", {
                day: "numeric", month: "long", year: "numeric"
              })}
            </p>
          )}

          {taskStatus === "unpaid" && (
            <Button
              onClick={() => handlePay("task")}
              disabled={paying}
              className="w-full mt-4 h-11 bg-gradient-to-r from-purple-600 to-violet-500 hover:from-purple-700 hover:to-violet-600 text-white font-bold rounded-xl shadow-md"
            >
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <IndianRupee className="h-4 w-4 mr-1" /> Pay ₹{taskFee} Now
                </>
              )}
            </Button>
          )}
        </motion.div>
      </div>

      {/* Payment Methods Info */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-sm font-bold text-slate-800 mb-4">Accepted Payment Methods</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { name: "UPI", desc: "GPay, PhonePe, Paytm", icon: "💳" },
            { name: "Cards", desc: "Visa, Mastercard, RuPay", icon: "💳" },
            { name: "Net Banking", desc: "All major banks", icon: "🏦" },
            { name: "Wallets", desc: "Paytm, Mobikwik", icon: "👛" },
            { name: "EMI", desc: "Easy installments", icon: "📅" },
          ].map((method) => (
            <div key={method.name} className="rounded-lg border border-slate-100 p-3 text-center hover:border-blue-200 transition">
              <span className="text-xl">{method.icon}</span>
              <p className="text-xs font-bold text-slate-800 mt-1">{method.name}</p>
              <p className="text-[10px] text-slate-400">{method.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Payment History */}
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-800 mb-4">Payment History</h3>
          <div className="space-y-3">
            {history.map((payment) => (
              <div
                key={payment._id}
                className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                    payment.verificationStatus === "approved"
                      ? "bg-emerald-50 text-emerald-600"
                      : payment.status === "paid"
                      ? "bg-amber-50 text-amber-600"
                      : "bg-slate-50 text-slate-500"
                  }`}>
                    {payment.verificationStatus === "approved" ? "✓" : "₹"}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 capitalize">
                      {payment.phase} Fee
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {new Date(payment.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric"
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">₹{payment.amount}</p>
                  <p className={`text-[10px] font-bold ${
                    payment.verificationStatus === "approved" ? "text-emerald-600" :
                    payment.verificationStatus === "rejected" ? "text-red-500" :
                    "text-amber-600"
                  }`}>
                    {payment.verificationStatus === "approved" ? "Verified" :
                     payment.verificationStatus === "rejected" ? "Rejected" :
                     payment.status === "paid" ? "Pending Verification" : "Created"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Security footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex items-center justify-center gap-2 text-xs text-slate-400 py-4"
      >
        <Shield className="h-4 w-4" />
        <span>All payments are 256-bit SSL encrypted and processed securely by Razorpay</span>
      </motion.div>
    </div>
  );
}

/* ===================== PAYMENT STATUS BADGE ===================== */
function PaymentStatusBadge({
  status,
  isFree = false,
}: {
  status: string;
  isFree?: boolean;
}) {
  if (isFree) {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
        <Sparkles className="h-4 w-4" /> Free — No payment required
      </div>
    );
  }

  if (status === "verified") {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
        <CheckCircle2 className="h-4 w-4" /> Verified ✓
      </div>
    );
  }

  if (status === "paid") {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        <Clock className="h-4 w-4" /> Paid — Pending admin verification
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
      <IndianRupee className="h-4 w-4" /> Not paid yet
    </div>
  );
}
