"use client";

import { useEffect, useState, useCallback } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Users,
  Send,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  Loader2,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface StudentProgress {
  _id: string;
  name: string;
  email: string;
  domain: string;
  courses: { courseId: string; courseTitle: string; progress: number }[];
  weeksAssigned: string[];
  weeksSubmitted: string[];
  weeksPending: string[];
  totalAssigned: number;
  totalSubmitted: number;
  totalPending: number;
}

interface RecentSubmission {
  _id: string;
  studentName: string;
  studentEmail: string;
  weekNumber: string;
  title: string;
  status: "pending" | "approved" | "rejected";
  submissionUrl: string;
  createdAt: string;
}

interface DashboardData {
  stats: {
    totalStudents: number;
    totalAssigned: number;
    totalReceived: number;
    totalPending: number;
  };
  students: StudentProgress[];
  recentSubmissions: RecentSubmission[];
}

export default function AssignmentsPage() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedStudent, setExpandedStudent] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);

  // Form state
  const [selectedStudent, setSelectedStudent] = useState("");
  const [weekNumber, setWeekNumber] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [showStudentDropdown, setShowStudentDropdown] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/assignment-dashboard");
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch {
      toast.error("Failed to load assignment dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !weekNumber || !taskTitle) {
      toast.error("Please fill in all required fields");
      return;
    }

    const student = data?.students.find((s) => s._id === selectedStudent);
    if (!student) {
      toast.error("Please select a valid student");
      return;
    }

    setAssigning(true);
    try {
      const res = await api.post("/admin/assign-task", {
        studentId: selectedStudent,
        domainId: student.domain,
        weekNumber,
        title: taskTitle,
        description: taskDescription,
        dueDate: dueDate || undefined,
      });
      if (res.data.success) {
        toast.success("Task assigned successfully!");
        setSelectedStudent("");
        setWeekNumber("");
        setTaskTitle("");
        setTaskDescription("");
        setDueDate("");
        setStudentSearch("");
        fetchDashboard();
      }
    } catch {
      toast.error("Failed to assign task");
    } finally {
      setAssigning(false);
    }
  };

  const filteredStudents = data?.students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.domain.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const dropdownStudents = data?.students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
      rejected: "bg-red-50 text-red-700 border-red-200",
    };
    return styles[status] || "bg-slate-50 text-slate-700 border-slate-200";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user || !data) return null;

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-md">
          <ClipboardList className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Assignment Management</h1>
          <p className="text-xs text-slate-500">Assign tasks and track student progress</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center">
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Students</p>
              <p className="text-lg font-bold text-slate-900">{data.stats.totalStudents}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-purple-50 flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Assignments Assigned</p>
              <p className="text-lg font-bold text-slate-900">{data.stats.totalAssigned}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Submissions Received</p>
              <p className="text-lg font-bold text-slate-900">{data.stats.totalReceived}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-amber-50 flex items-center justify-center">
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Pending</p>
              <p className="text-lg font-bold text-slate-900">{data.stats.totalPending}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Assign New Assignment Form */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <Plus className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">Assign New Assignment</h2>
        </div>

        <form onSubmit={handleAssignTask} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Student Selector */}
            <div className="relative">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Select Student *
              </label>
              <Input
                placeholder="Search student by name..."
                value={studentSearch}
                onChange={(e) => {
                  setStudentSearch(e.target.value);
                  setShowStudentDropdown(true);
                }}
                onFocus={() => setShowStudentDropdown(true)}
                className="text-sm"
              />
              {showStudentDropdown && studentSearch && (
                <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {dropdownStudents?.length === 0 && (
                    <p className="px-3 py-2 text-xs text-slate-400">No students found</p>
                  )}
                  {dropdownStudents?.slice(0, 10).map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => {
                        setSelectedStudent(s._id);
                        setStudentSearch(s.name);
                        setShowStudentDropdown(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 text-xs transition-colors"
                    >
                      <span className="font-medium text-slate-800">{s.name}</span>
                      <span className="text-slate-400 ml-2">({s.domain})</span>
                    </button>
                  ))}
                </div>
              )}
              {selectedStudent && (
                <p className="text-[10px] text-emerald-600 mt-1">
                  ✓ Domain: {data.students.find((s) => s._id === selectedStudent)?.domain}
                </p>
              )}
            </div>

            {/* Week Number */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Week Number *
              </label>
              <Input
                placeholder="e.g. 1, 2, 3..."
                value={weekNumber}
                onChange={(e) => setWeekNumber(e.target.value)}
                className="text-sm"
              />
            </div>

            {/* Assignment Title */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Assignment Title *
              </label>
              <Input
                placeholder="Enter assignment title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="text-sm"
              />
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Due Date
              </label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="text-sm"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Description
            </label>
            <textarea
              placeholder="Describe the assignment..."
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          <Button
            type="submit"
            disabled={assigning}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2 rounded-lg"
          >
            {assigning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />
            ) : (
              <Send className="h-3.5 w-3.5 mr-2" />
            )}
            {assigning ? "Assigning..." : "Assign Task"}
          </Button>
        </form>
      </motion.div>

      {/* Student Progress Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Student Progress</h2>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs h-8"
            />
          </div>
        </div>

        <div className="space-y-1">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
            <div className="col-span-1"></div>
            <div className="col-span-3">Student</div>
            <div className="col-span-2">Domain</div>
            <div className="col-span-2 text-center">Assigned</div>
            <div className="col-span-2 text-center">Submitted</div>
            <div className="col-span-2 text-center">Pending</div>
          </div>

          {filteredStudents?.length === 0 && (
            <p className="text-center text-xs text-slate-400 py-8">No students found</p>
          )}

          {filteredStudents?.map((student) => (
            <div key={student._id} className="border-b border-slate-50 last:border-0">
              <button
                onClick={() =>
                  setExpandedStudent(expandedStudent === student._id ? null : student._id)
                }
                className="w-full grid grid-cols-12 gap-2 px-3 py-2.5 items-center hover:bg-slate-50 rounded-lg transition-colors text-left"
              >
                <div className="col-span-1">
                  {expandedStudent === student._id ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </div>
                <div className="col-span-3">
                  <p className="text-xs font-semibold text-slate-800 truncate">{student.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{student.email}</p>
                </div>
                <div className="col-span-2">
                  <span className="inline-block text-[10px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                    {student.domain}
                  </span>
                </div>
                <div className="col-span-2 text-center">
                  <span className="text-xs font-bold text-slate-700">{student.totalAssigned}</span>
                </div>
                <div className="col-span-2 text-center">
                  <span className="text-xs font-bold text-emerald-600">{student.totalSubmitted}</span>
                </div>
                <div className="col-span-2 text-center">
                  <span className={`text-xs font-bold ${student.totalPending > 0 ? "text-amber-600" : "text-slate-400"}`}>
                    {student.totalPending}
                  </span>
                </div>
              </button>

              {/* Expanded Details */}
              {expandedStudent === student._id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-3"
                >
                  <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                    {student.courses.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Enrolled Courses</p>
                        {student.courses.map((c) => (
                          <p key={c.courseId} className="text-xs text-slate-700">
                            {c.courseTitle} — <span className="text-blue-600">{c.progress}%</span>
                          </p>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Assigned Weeks</p>
                        <div className="flex flex-wrap gap-1">
                          {student.weeksAssigned.length === 0 && (
                            <span className="text-[10px] text-slate-400">None</span>
                          )}
                          {student.weeksAssigned.map((w) => (
                            <span key={w} className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                              W{w}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Submitted Weeks</p>
                        <div className="flex flex-wrap gap-1">
                          {student.weeksSubmitted.length === 0 && (
                            <span className="text-[10px] text-slate-400">None</span>
                          )}
                          {student.weeksSubmitted.map((w) => (
                            <span key={w} className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                              W{w}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Pending Weeks</p>
                        <div className="flex flex-wrap gap-1">
                          {student.weeksPending.length === 0 && (
                            <span className="text-[10px] text-slate-400">All done!</span>
                          )}
                          {student.weeksPending.map((w) => (
                            <span key={w} className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                              W{w}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Recent Submissions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">Recent Submissions</h2>
        </div>

        {data.recentSubmissions.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-6">No submissions yet</p>
        ) : (
          <div className="space-y-2">
            {data.recentSubmissions.map((sub) => (
              <div
                key={sub._id}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors border border-slate-50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-slate-600">
                      {sub.studentName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{sub.studentName}</p>
                    <p className="text-[10px] text-slate-400">
                      Week {sub.weekNumber} — {sub.title}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getStatusBadge(sub.status)}`}
                  >
                    {sub.status}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(sub.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
