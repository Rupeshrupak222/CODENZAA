"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  MonitorPlay,
  Rocket,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import api from "@/lib/api";

interface TaskSubmission {
  _id: string;
  weekNumber: string;
  title: string;
  status: "pending" | "approved" | "rejected";
}

interface DomainTask {
  _id: string;
  weekNumber: string;
  title: string;
}

interface BackendCourse {
  _id: string;
  title: string;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [domainTasks, setDomainTasks] = useState<DomainTask[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [backendCourseCount, setBackendCourseCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const domainId = user?.internshipDomain || user?.selectedDomain;
  const domainTitle = INTERNSHIP_DOMAINS.find((d) => d.id === domainId)?.title || domainId;

  useEffect(() => {
    if (!domainId) {
      setLoading(false);
      return;
    }
    const fetchAll = async () => {
      try {
        const [tasksRes, subsRes, coursesRes] = await Promise.all([
          api.get("/users/domain-tasks").catch(() => ({ data: { success: false } })),
          api.get("/users/tasks/me").catch(() => ({ data: { success: false } })),
          api.get("/courses").catch(() => ({ data: { success: false } })),
        ]);
        if (tasksRes.data.success) setDomainTasks(tasksRes.data.data?.tasks || []);
        if (subsRes.data.success) setSubmissions(subsRes.data.data || []);
        if (coursesRes.data.success) setBackendCourseCount((coursesRes.data.data || []).length);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [domainId]);

  // No course enrolled
  if (!domainId) {
    return <NoCourseEnrolled userName={user?.name} />;
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // Stats
  const totalTasks = domainTasks.length;
  const submittedWeeks = new Set(submissions.map((s) => s.weekNumber));
  const completedTasks = submissions.filter((s) => s.status === "approved").length;
  const pendingTasks = submissions.filter((s) => s.status === "pending").length;
  const attendancePercent = totalTasks > 0 ? Math.round((submittedWeeks.size / totalTasks) * 100) : 0;
  // Total enrolled = 1 domain + backend courses enrolled
  const totalEnrolled = 1 + backendCourseCount;

  return (
    <div className="max-w-6xl mx-auto space-y-6 px-2 sm:px-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {user?.name?.split(" ")[0]}&apos;s Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back! Here is your progress summary.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100">
          <GraduationCap className="h-4 w-4 text-blue-600" />
          <span className="text-xs font-semibold text-blue-700 truncate max-w-[200px]">
            {domainTitle}
          </span>
        </div>
      </motion.div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard
          icon={<BookOpen className="h-5 w-5 text-blue-500" />}
          label="Enrolled Courses"
          value={String(totalEnrolled)}
          sub="Active"
          subColor="text-emerald-600"
          iconBg="bg-blue-50"
          delay={0}
        />
        <StatCard
          icon={<MonitorPlay className="h-5 w-5 text-purple-500" />}
          label="Total Tasks"
          value={String(totalTasks)}
          sub="Assigned"
          subColor="text-blue-600"
          iconBg="bg-purple-50"
          delay={0.05}
        />
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          label="Attendance"
          value={`${attendancePercent}%`}
          sub="Submission Rate"
          subColor="text-amber-600"
          iconBg="bg-emerald-50"
          delay={0.1}
        />
        <StatCard
          icon={<Clock className="h-5 w-5 text-rose-500" />}
          label="Pending"
          value={String(pendingTasks)}
          sub="Under Review"
          subColor="text-rose-600"
          iconBg="bg-rose-50"
          delay={0.15}
        />
        <StatCard
          icon={<GraduationCap className="h-5 w-5 text-indigo-500" />}
          label="Completed"
          value={String(completedTasks)}
          sub="Approved"
          subColor="text-indigo-600"
          iconBg="bg-indigo-50"
          delay={0.2}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Overall Progress */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">Overall Progress</h3>
            <span className="text-sm font-bold text-blue-600">{attendancePercent}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden mb-4">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
              initial={{ width: 0 }}
              animate={{ width: `${attendancePercent}%` }}
              transition={{ duration: 0.8, delay: 0.3 }}
            />
          </div>
          <p className="text-xs text-slate-500">
            {submittedWeeks.size} of {totalTasks} tasks submitted
          </p>
          <Link href="/dashboard/assignments" className="text-xs font-semibold text-blue-600 hover:text-blue-700 mt-2 inline-block">
            View Assignments →
          </Link>
        </motion.div>

        {/* Task Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">Task Breakdown</h3>
            <Link href="/dashboard/courses" className="text-xs text-blue-500 font-medium">
              My Courses
            </Link>
          </div>
          <div className="flex flex-col items-center">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#f1f5f9" strokeWidth="3.5" />
                <circle
                  cx="18" cy="18" r="14" fill="none"
                  stroke="#10b981" strokeWidth="3.5"
                  strokeDasharray={`${totalTasks > 0 ? (completedTasks / totalTasks) * 88 : 0} 88`}
                  strokeLinecap="round"
                />
                <circle
                  cx="18" cy="18" r="14" fill="none"
                  stroke="#f59e0b" strokeWidth="3.5"
                  strokeDasharray={`${totalTasks > 0 ? (pendingTasks / totalTasks) * 88 : 0} 88`}
                  strokeDashoffset={`-${totalTasks > 0 ? (completedTasks / totalTasks) * 88 : 0}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-slate-900">{totalTasks}</span>
                <span className="text-[10px] text-slate-400">Total</span>
              </div>
            </div>
            <div className="flex gap-4 mt-3 text-[11px]">
              <span className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-emerald-500" /> Done ({completedTasks})
              </span>
              <span className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-amber-500" /> Pending ({pendingTasks})
              </span>
              <span className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-slate-300" /> Left ({totalTasks - submittedWeeks.size})
              </span>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/dashboard/courses" className="rounded-xl bg-blue-50 p-4 flex flex-col items-center gap-2 hover:shadow-md transition">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <span className="text-[11px] font-bold text-slate-700">My Courses</span>
            </Link>
            <Link href="/dashboard/assignments" className="rounded-xl bg-purple-50 p-4 flex flex-col items-center gap-2 hover:shadow-md transition">
              <MonitorPlay className="h-5 w-5 text-purple-600" />
              <span className="text-[11px] font-bold text-slate-700">Assignments</span>
            </Link>
            <Link href="/dashboard/quiz" className="rounded-xl bg-amber-50 p-4 flex flex-col items-center gap-2 hover:shadow-md transition">
              <CheckCircle2 className="h-5 w-5 text-amber-600" />
              <span className="text-[11px] font-bold text-slate-700">Quizzes</span>
            </Link>
            <Link href="/dashboard/ai" className="rounded-xl bg-emerald-50 p-4 flex flex-col items-center gap-2 hover:shadow-md transition">
              <GraduationCap className="h-5 w-5 text-emerald-600" />
              <span className="text-[11px] font-bold text-slate-700">AI Support</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ===================== NO COURSE ENROLLED ===================== */
function NoCourseEnrolled({ userName }: { userName?: string }) {
  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-16 px-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <div className="relative mx-auto w-28 h-28 mb-6">
          <div className="absolute inset-0 rounded-full bg-blue-50 animate-pulse" />
          <div className="relative flex items-center justify-center h-full">
            <Rocket className="h-14 w-14 text-blue-600" />
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Welcome, {userName?.split(" ")[0] || "Student"}! 🎉
        </h1>
        <p className="text-base text-slate-600 mt-2 max-w-md mx-auto">
          You haven&apos;t enrolled in any course yet. Browse our programs and pick a track to start your internship journey.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="mt-8 rounded-2xl border border-blue-100 bg-gradient-to-b from-blue-50/70 to-white p-6 sm:p-8 text-center shadow-sm"
      >
        <GraduationCap className="h-10 w-10 text-blue-600 mx-auto mb-4" />
        <h2 className="text-lg font-bold text-slate-900">Choose Your Internship Track</h2>
        <p className="text-sm text-slate-500 mt-1.5 max-w-sm mx-auto">
          We offer 15+ domains — Web Dev, Data Science, AI/ML, Digital Marketing and more.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          <Link href="/dashboard/courses">
            <Button className="h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md">
              <Search className="h-4 w-4 mr-2" /> Browse & Enroll Courses
            </Button>
          </Link>
          <Link href="/domains">
            <Button variant="outline" className="h-11 px-6 border-blue-200 text-blue-600 hover:bg-blue-50 font-semibold rounded-xl">
              <BookOpen className="h-4 w-4 mr-2" /> View All Domains
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

/* ===================== STAT CARD ===================== */
function StatCard({ icon, label, value, sub, subColor, iconBg, delay }: {
  icon: React.ReactNode; label: string; value: string; sub: string; subColor: string; iconBg: string; delay: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm flex flex-col justify-between"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${iconBg}`}>{icon}</div>
      </div>
      <p className={`text-[11px] font-semibold mt-2 ${subColor}`}>{sub}</p>
    </motion.div>
  );
}
