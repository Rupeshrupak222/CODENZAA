"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  IndianRupee,
  Loader2,
  Search,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

interface CoursePayment {
  _id: string;
  course: {
    _id: string;
    title: string;
    category: string;
    duration: string;
    price: number;
  } | null;
  amount: number;
  status: "unpaid" | "paid" | "verified" | "rejected";
  createdAt: string;
  verifiedAt: string | null;
  metadata?: Record<string, unknown>;
}

interface StudentPaymentEntry {
  user: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    selectedDomain?: string;
    internshipDomain?: string;
    college?: string;
    avatar?: string;
    profilePhoto?: string;
  };
  payments: CoursePayment[];
  totalPaid: number;
  courseCount: number;
}

export default function AdminPaymentHistoryPage() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<StudentPaymentEntry[]>([]);
  const [search, setSearch] = useState("");
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    fetchHistory();
  }, [token, user]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/course-payments/history", {
        params: search ? { search } : {},
      });
      if (data.success) setStudents(data.data || []);
    } catch {
      toast.error("Failed to load payment history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    const timer = setTimeout(() => fetchHistory(), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const toggleStudent = (id: string) => {
    setExpandedStudent(expandedStudent === id ? null : id);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> Verified
          </span>
        );
      case "paid":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
            <XCircle className="h-3 w-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-600 border border-slate-200">
            Unpaid
          </span>
        );
    }
  };

  // Stats
  const totalStudents = students.length;
  const totalRevenue = students.reduce((sum, s) => sum + s.totalPaid, 0);
  const pendingCount = students.filter((s) =>
    s.payments.some((p) => p.status === "paid")
  ).length;

  if (loading && students.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => router.push("/admin/payments")}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 transition mb-3 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Payments
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <IndianRupee className="h-7 w-7 text-blue-600" />
              Payment History
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Student-wise payment records — click to view course-wise breakdown
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-center">
          <p className="text-[10px] uppercase font-bold text-blue-500 tracking-wider">Total Students</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{totalStudents}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-center">
          <p className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">Total Revenue</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">₹{totalRevenue.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-100 p-4 text-center">
          <p className="text-[10px] uppercase font-bold text-amber-500 tracking-wider">Pending Verification</p>
          <p className="text-2xl font-black text-amber-700 mt-1">{pendingCount}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search student by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-10 rounded-xl border-slate-200 text-sm"
        />
      </div>

      {/* Student List */}
      {students.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <IndianRupee className="h-10 w-10 text-slate-200 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-600">No payment records found</p>
          <p className="text-xs text-slate-400 mt-1">Students will appear here once they make payments</p>
        </div>
      ) : (
        <div className="space-y-3">
          {students.map((entry, idx) => {
            const isExpanded = expandedStudent === entry.user._id;
            const verifiedCount = entry.payments.filter((p) => p.status === "verified").length;
            const pendingPayments = entry.payments.filter((p) => p.status === "paid").length;

            return (
              <motion.div
                key={entry.user._id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.02 }}
                className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden"
              >
                {/* Student Row — Clickable */}
                <button
                  onClick={() => toggleStudent(entry.user._id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center text-sm font-bold text-blue-700 shrink-0">
                      {entry.user.name?.charAt(0)?.toUpperCase() || "S"}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{entry.user.name}</p>
                      <p className="text-[11px] text-slate-500">{entry.user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Quick stats */}
                    <div className="hidden sm:flex items-center gap-3 text-xs">
                      <span className="bg-slate-100 px-2 py-1 rounded-md font-semibold text-slate-600">
                        {entry.courseCount} course{entry.courseCount > 1 ? "s" : ""}
                      </span>
                      {pendingPayments > 0 && (
                        <span className="bg-amber-50 text-amber-700 px-2 py-1 rounded-md font-semibold border border-amber-200">
                          {pendingPayments} pending
                        </span>
                      )}
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                        ₹{entry.totalPaid}
                      </span>
                    </div>
                    {/* Expand icon */}
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-100 bg-slate-50/50 p-4 space-y-3">
                        {/* Student info */}
                        <div className="flex flex-wrap gap-4 text-xs text-slate-600 mb-3">
                          {entry.user.phone && (
                            <span>📱 {entry.user.phone}</span>
                          )}
                          {entry.user.college && (
                            <span>🏫 {entry.user.college}</span>
                          )}
                          {(entry.user.selectedDomain || entry.user.internshipDomain) && (
                            <span>🎯 {entry.user.selectedDomain || entry.user.internshipDomain}</span>
                          )}
                        </div>

                        {/* Course-wise payments */}
                        <div className="space-y-2">
                          {entry.payments.map((payment) => (
                            <div
                              key={payment._id}
                              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3"
                            >
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                                  <BookOpen className="h-4 w-4 text-blue-600" />
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-slate-800">
                                    {payment.course?.title || "Unknown Course"}
                                  </p>
                                  <p className="text-[10px] text-slate-400">
                                    {payment.course?.category} • {new Date(payment.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-bold text-slate-900">₹{payment.amount}</span>
                                {getStatusBadge(payment.status)}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Total */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                          <span className="text-xs font-semibold text-slate-500">
                            Total Paid ({verifiedCount} verified, {pendingPayments} pending)
                          </span>
                          <span className="text-base font-black text-emerald-700">₹{entry.totalPaid}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
