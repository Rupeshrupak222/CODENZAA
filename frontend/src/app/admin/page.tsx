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
} from "recharts";
import { toast } from "sonner";
import {
  Users,
  Briefcase,
  BookOpen,
  IndianRupee,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  const [students, setStudents] = useState<{ _id: string; name: string; email: string; approvedByAdmin?: boolean }[]>([]);
  const [approving, setApproving] = useState<string | null>(null);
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
  const [rejectingStudent, setRejectingStudent] = useState<string | null>(null);
  const [taskRejectNote, setTaskRejectNote] = useState<Record<string, string>>({});

  const loadTasks = () => {
    api.get("/admin/tasks", { params: { status: "pending" } }).then(({ data }) => {
      if (data.success) setTasks(data.data || []);
    });
  };

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/users?role=student&limit=10"),
    ])
      .then(([statsRes, usersRes]) => {
        if (statsRes.data.success) setStats(statsRes.data.data);
        if (usersRes.data.success) setStudents(usersRes.data.data.users);
      })
      .catch(() => {
        toast.error("Could not load admin data. Check that the backend is running.");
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
        setTaskRejectNote((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    } catch {
      toast.error("Review failed");
    } finally {
      setReviewingTask(null);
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

  const approveStudent = async (id: string) => {
    setApproving(id);
    try {
      const { data } = await api.patch(`/admin/users/${id}/approve`, {});
      if (data.success) {
        toast.success("Student approved & email sent!");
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

  const cards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-[#2563eb]", bg: "bg-blue-50" },
    { label: "Active Internships", value: stats.activeInternships, icon: Briefcase, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Certificates Issued", value: stats.certificatesIssued, icon: BookOpen, color: "text-cyan-600", bg: "bg-cyan-50" },
    { label: "Revenue (₹)", value: `₹${stats.revenue.toLocaleString()}`, icon: IndianRupee, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Pending Tasks", value: stats.pendingApplications, icon: ClipboardList, color: "text-amber-600", bg: "bg-amber-50" },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Codenza Admin Dashboard</h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Real-time platform status, pending task reviews, student approvals, and system telemetry.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.label} className="border-[#2563eb]/20 shadow-xs">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-slate-500">{c.label}</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{c.value}</p>
              </div>
              <div className={`h-11 w-11 rounded-xl ${c.bg} flex items-center justify-center`}>
                <c.icon className={`h-5 w-5 ${c.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg font-black text-slate-900">Student Account Approvals</CardTitle>
          <CardDescription className="text-xs font-bold text-slate-500">
            Review newly registered students requiring admin approval before task submissions
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {students.length === 0 ? (
            <p className="text-center py-6 text-xs font-bold text-slate-500">No pending student approvals.</p>
          ) : (
            <ul className="space-y-3">
              {students.map((s) => (
                <li key={s._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm sm:text-base">{s.name}</p>
                    <p className="text-xs font-semibold text-slate-500">{s.email}</p>
                  </div>
                  {s.approvedByAdmin ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black text-emerald-700">
                      Approved ✓
                    </span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        disabled={approving === s._id}
                        onClick={() => approveStudent(s._id)}
                        className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold text-xs"
                      >
                        {approving === s._id ? "..." : "Approve"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={rejectingStudent === s._id}
                        onClick={() => rejectStudent(s._id)}
                        className="border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs"
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="flex items-center gap-2 text-lg font-black text-slate-900">
            <ClipboardList className="h-5 w-5 text-[#2563eb]" />
            Task Submissions (Pending Review)
          </CardTitle>
          <CardDescription className="text-xs font-bold text-slate-500">
            Grade weekly student project URL submissions
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {tasks.length === 0 ? (
            <p className="text-center py-6 text-xs font-bold text-slate-500">No pending task submissions for review.</p>
          ) : (
            <ul className="space-y-4">
              {tasks.map((t) => (
                <li
                  key={t._id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-extrabold text-slate-900 text-base">{t.title}</p>
                      <p className="text-xs font-semibold text-slate-600">
                        Student: <strong className="text-slate-900">{t.user?.name}</strong> ({t.user?.email})
                      </p>
                      <span className="inline-block rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-black text-[#2563eb]">
                        {t.weekNumber}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        disabled={reviewingTask === t._id}
                        onClick={() => reviewTask(t._id, "approved")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                      >
                        Approve Task
                      </Button>
                    </div>
                  </div>

                  <a
                    href={t.submissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-xs font-mono font-bold text-[#2563eb] hover:underline break-all bg-slate-50 p-2.5 rounded-lg border border-slate-200"
                  >
                    Submission URL: {t.submissionUrl}
                  </a>

                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      placeholder="Rejection reason (required if rejecting)..."
                      className="flex-1 h-9 text-xs font-semibold rounded-xl border-slate-300 bg-slate-50 focus:border-[#2563eb]"
                      value={taskRejectNote[t._id] || ""}
                      onChange={(e) =>
                        setTaskRejectNote((prev) => ({ ...prev, [t._id]: e.target.value }))
                      }
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={reviewingTask === t._id}
                      onClick={() => reviewTask(t._id, "rejected")}
                      className="border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs shrink-0"
                    >
                      Reject Task
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
            <CardTitle className="text-base font-black text-slate-900">User Growth (30 days)</CardTitle>
          </CardHeader>
          <CardContent className="p-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="_id" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#cbd5e1' }} />
                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
            <CardTitle className="text-base font-black text-slate-900">Platform Metrics Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Users", value: stats.totalUsers },
                  { name: "Jobs", value: stats.totalInternships },
                  { name: "Courses", value: stats.totalCourses },
                ]}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#cbd5e1' }} />
                <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
