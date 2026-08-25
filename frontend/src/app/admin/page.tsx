"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { toast } from "sonner";
import {
  Users,
  Briefcase,
  BookOpen,
  IndianRupee,
  ClipboardList,
  TrendingUp,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  XCircle,
  UserPlus,
  CreditCard,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

export default function AdminPage() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInternships: 0,
    activeInternships: 0,
    totalCourses: 0,
    certificatesIssued: 0,
    pendingApplications: 0,
    revenue: 0,
    userGrowth: [] as { _id: string; count: number }[],
  });
  const [students, setStudents] = useState<
    { _id: string; name: string; email: string; phone?: string; selectedDomain?: string; approvedByAdmin?: boolean; createdAt?: string }[]
  >([]);
  const [approving, setApproving] = useState<string | null>(null);
  const [rejectingStudent, setRejectingStudent] = useState<string | null>(null);
  const [tasks, setTasks] = useState<
    {
      _id: string;
      weekNumber: string;
      title: string;
      submissionUrl: string;
      status: string;
      user: { name: string; email: string };
    }[]
  >([]);
  const [reviewingTask, setReviewingTask] = useState<string | null>(null);
  const [taskRejectNote, setTaskRejectNote] = useState<Record<string, string>>({});
  const [coursePayments, setCoursePayments] = useState<
    { _id: string; amount: number; status: string; course?: { title: string }; user?: { name: string; email: string } }[]
  >([]);

  const loadTasks = () => {
    api.get("/admin/tasks", { params: { status: "pending" } }).then(({ data }) => {
      if (data.success) setTasks(data.data || []);
    });
  };

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/users?role=student&limit=15"),
      api.get("/admin/course-payments?status=paid").catch(() => ({ data: { success: false, data: [] } })),
    ])
      .then(([statsRes, usersRes, paymentsRes]) => {
        if (statsRes.data.success) setStats(statsRes.data.data);
        if (usersRes.data.success) setStudents(usersRes.data.data.users || usersRes.data.data);
        if (paymentsRes.data.success) setCoursePayments(paymentsRes.data.data || []);
      })
      .catch(() => {
        toast.error("Could not load admin data.");
      });
    loadTasks();
  }, [token, user, router]);

  const reviewTask = async (id: string, status: "approved" | "rejected") => {
    setReviewingTask(id);
    try {
      const adminNote = status === "rejected" ? taskRejectNote[id]?.trim() : undefined;
      if (status === "rejected" && !adminNote) {
        toast.error("Add a rejection reason before rejecting");
        return;
      }
      const { data } = await api.patch(`/admin/tasks/${id}/review`, { status, adminNote });
      if (data.success) {
        toast.success(status === "approved" ? "Task approved" : "Task rejected");
        setTasks((prev) => prev.filter((t) => t._id !== id));
      }
    } catch {
      toast.error("Review failed");
    } finally {
      setReviewingTask(null);
    }
  };

  const approveStudent = async (id: string) => {
    setApproving(id);
    try {
      const { data } = await api.patch(`/admin/users/${id}/approve`, {});
      if (data.success) {
        toast.success("Student approved & offer letter sent!");
        setStudents((prev) =>
          prev.map((s) => (s._id === id ? { ...s, approvedByAdmin: true } : s))
        );
      }
    } catch {
      toast.error("Approval failed");
    } finally {
      setApproving(null);
    }
  };

  const rejectStudent = async (id: string) => {
    const reason = window.prompt("Rejection reason (optional):");
    if (reason === null) return;
    setRejectingStudent(id);
    try {
      const { data } = await api.patch(`/admin/users/${id}/reject`, { reason });
      if (data.success) {
        toast.success("Student rejected");
        setStudents((prev) => prev.filter((s) => s._id !== id));
      }
    } catch {
      toast.error("Rejection failed");
    } finally {
      setRejectingStudent(null);
    }
  };

  const pendingStudents = students.filter((s) => !s.approvedByAdmin);
  const pendingPayments = coursePayments.filter((p) => p.status === "paid");

  // Pagination for applications
  const [appPage, setAppPage] = useState(1);
  const appPerPage = 5;
  const totalAppPages = Math.ceil(pendingStudents.length / appPerPage);
  const paginatedApps = pendingStudents.slice(
    (appPage - 1) * appPerPage,
    appPage * appPerPage
  );

  // Revenue by course for pie chart
  const courseRevenueMap: Record<string, number> = {};
  coursePayments.forEach((p) => {
    if (p.status === "paid" || p.status === "verified") {
      const name = p.course?.title || "Unknown";
      courseRevenueMap[name] = (courseRevenueMap[name] || 0) + p.amount;
    }
  });
  const pieData = Object.entries(courseRevenueMap).map(([name, value]) => ({ name, value }));
  const COLORS = ["#2563eb", "#06b6d4", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444"];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Welcome back, {user?.name?.split(" ")[0] || "Admin"} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here&apos;s what&apos;s happening with your platform today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl h-9 px-4"
            onClick={() => router.push("/admin/offer-letter")}
          >
            Send Offer Letter
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-xs font-bold rounded-xl h-9 px-4 border-slate-200"
            onClick={() => router.push("/admin/mail-sender")}
          >
            Send Mail
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Students", value: stats.totalUsers, icon: Users, color: "from-blue-500 to-blue-600", trend: "+12%" },
          { label: "Active Courses", value: stats.totalCourses, icon: BookOpen, color: "from-cyan-500 to-teal-500", trend: "+3" },
          { label: "Revenue", value: `₹${stats.revenue.toLocaleString()}`, icon: IndianRupee, color: "from-emerald-500 to-green-500", trend: "+₹2.4k" },
          { label: "Pending Tasks", value: tasks.length, icon: ClipboardList, color: "from-amber-500 to-orange-500", trend: "" },
          { label: "Certificates", value: stats.certificatesIssued, icon: GraduationCap, color: "from-purple-500 to-violet-500", trend: "+5" },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl bg-white border border-slate-100 p-4 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-md`}>
                <card.icon className="h-5 w-5 text-white" />
              </div>
              {card.trend && (
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                  <TrendingUp className="h-2.5 w-2.5" /> {card.trend}
                </span>
              )}
            </div>
            <p className="text-2xl font-black text-slate-900">{card.value}</p>
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* New Applications / Student Approvals */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-slate-900">New Applications</h2>
              <p className="text-xs text-slate-500">Students waiting for approval & offer letter</p>
            </div>
            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">
              {pendingStudents.length} pending
            </span>
          </div>
          <div className="p-4 max-h-[400px] overflow-y-auto">
            {paginatedApps.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                <CheckCircle2 className="h-10 w-10 mb-2" />
                <p className="text-sm font-semibold">All caught up! No pending approvals.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {paginatedApps.map((s) => (
                  <div key={s._id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 hover:bg-slate-50 transition">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center shrink-0">
                        <UserPlus className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{s.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{s.email}</p>
                        {s.selectedDomain && (
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded mt-1 inline-block">
                            {s.selectedDomain}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        onClick={() => approveStudent(s._id)}
                        disabled={approving === s._id}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold h-8 rounded-lg px-3"
                      >
                        {approving === s._id ? "..." : "Approve"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => rejectStudent(s._id)}
                        disabled={rejectingStudent === s._id}
                        className="border-red-200 text-red-500 hover:bg-red-50 text-[11px] font-bold h-8 rounded-lg px-3"
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Pagination for Applications */}
          {totalAppPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <p className="text-[11px] font-semibold text-slate-500">
                {pendingStudents.length} total • Page {appPage}/{totalAppPages}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={appPage <= 1}
                  onClick={() => setAppPage((p) => p - 1)}
                  className="text-[11px] font-bold h-7 rounded-lg px-3"
                >
                  Prev
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={appPage >= totalAppPages}
                  onClick={() => setAppPage((p) => p + 1)}
                  className="text-[11px] font-bold h-7 rounded-lg px-3"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Payment Overview */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-black text-slate-900">Payment Overview</h2>
            <p className="text-xs text-slate-500">Course-wise revenue breakdown</p>
          </div>
          <div className="p-4">
            {pieData.length > 0 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => `₹${val}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-sm text-slate-400">
                No payment data yet
              </div>
            )}
            <div className="space-y-2 mt-3">
              {pieData.slice(0, 4).map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[idx % COLORS.length] }} />
                    <span className="font-semibold text-slate-700 truncate max-w-[120px]">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">₹{item.value}</span>
                </div>
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="w-full mt-4 text-xs font-bold rounded-xl h-8 border-slate-200"
              onClick={() => router.push("/admin/payments")}
            >
              View All Payments <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* Task Submissions */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-slate-900">Pending Task Submissions</h2>
            <p className="text-xs text-slate-500">Review and grade student assignments</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs font-bold rounded-xl h-8 border-slate-200"
            onClick={() => router.push("/admin/task-submissions")}
          >
            View All <ArrowUpRight className="h-3 w-3 ml-1" />
          </Button>
        </div>
        <div className="p-4">
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400">
              <ClipboardList className="h-9 w-9 mb-2" />
              <p className="text-sm font-semibold">No pending submissions</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.slice(0, 5).map((t) => (
                <div key={t._id} className="rounded-xl border border-slate-100 p-4 hover:bg-slate-50 transition">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900">{t.title}</p>
                      <p className="text-[11px] text-slate-500">
                        by <strong>{t.user?.name}</strong> • {t.user?.email}
                      </p>
                      <span className="inline-block text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {t.weekNumber}
                      </span>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button
                        size="sm"
                        onClick={() => reviewTask(t._id, "approved")}
                        disabled={reviewingTask === t._id}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold h-7 rounded-lg px-3"
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => reviewTask(t._id, "rejected")}
                        disabled={reviewingTask === t._id || !taskRejectNote[t._id]?.trim()}
                        className="border-red-200 text-red-500 hover:bg-red-50 text-[11px] font-bold h-7 rounded-lg px-3"
                      >
                        <XCircle className="h-3 w-3 mr-1" /> Reject
                      </Button>
                    </div>
                  </div>
                  <a
                    href={t.submissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-2 text-[11px] font-mono text-blue-600 hover:underline truncate bg-slate-50 p-2 rounded-lg border border-slate-100"
                  >
                    {t.submissionUrl}
                  </a>
                  <Input
                    placeholder="Rejection note (required to reject)"
                    className="mt-2 h-8 text-xs rounded-lg border-slate-200"
                    value={taskRejectNote[t._id] || ""}
                    onChange={(e) => setTaskRejectNote((prev) => ({ ...prev, [t._id]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-black text-slate-900">Student Growth (30 days)</h2>
          </div>
          <div className="p-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="_id" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Metrics */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-black text-slate-900">Platform Overview</h2>
          </div>
          <div className="p-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Students", value: stats.totalUsers },
                  { name: "Courses", value: stats.totalCourses },
                  { name: "Internships", value: stats.totalInternships },
                  { name: "Certificates", value: stats.certificatesIssued },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {[0, 1, 2, 3].map((i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Payments Pending */}
      {pendingPayments.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-slate-900">Payments Pending Verification</h2>
              <p className="text-xs text-slate-500">Students who paid ₹99 — verify to grant access</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="text-xs font-bold rounded-xl h-8 border-slate-200"
              onClick={() => router.push("/admin/payments")}
            >
              Manage <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          <div className="p-4 space-y-2">
            {pendingPayments.slice(0, 5).map((p) => (
              <div key={p._id} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{p.user?.name || "Student"}</p>
                  <p className="text-[11px] text-slate-500">{p.course?.title || "Course"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">₹{p.amount}</span>
                  <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    <Clock className="h-2.5 w-2.5 inline mr-0.5" /> Pending
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
