"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, CheckCircle2, XCircle, Clock, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import api from "@/lib/api";

interface TaskSubmission {
  _id: string;
  user: { _id: string; name: string; email: string };
  weekNumber: string;
  title: string;
  submissionUrl: string;
  notes?: string;
  status: "pending" | "approved" | "rejected";
  feedback?: string;
  createdAt: string;
}

export default function AdminTaskSubmissionsPage() {
  const [tasks, setTasks] = useState<TaskSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState<Record<string, string>>({});

  const fetchSubmissions = () => {
    setLoading(true);
    api
      .get("/admin/tasks/submissions")
      .then(({ data }) => {
        if (data.success) setTasks(data.data || []);
      })
      .catch(() => toast.error("Failed to load task submissions"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleReview = async (taskId: string, status: "approved" | "rejected") => {
    const note = rejectionNotes[taskId] || "";
    if (status === "rejected" && !note.trim()) {
      toast.error("Please provide a rejection note for the student");
      return;
    }

    setReviewing(taskId);
    try {
      const { data } = await api.post(`/admin/tasks/review/${taskId}`, {
        status,
        feedback: note,
      });
      if (data.success) {
        toast.success(`Task ${status} successfully`);
        fetchSubmissions();
      }
    } catch {
      toast.error("Failed to update task submission review status");
    } finally {
      setReviewing(null);
    }
  };

  const filteredTasks = tasks.filter((t) =>
    filterStatus === "all" ? true : t.status === filterStatus
  );

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="h-7 w-7 text-[#2563eb]" />
            Task Submissions Management
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Review, grade, and approve weekly student project URL submissions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {["all", "pending", "approved", "rejected"].map((st) => (
            <Button
              key={st}
              size="sm"
              variant={filterStatus === st ? "default" : "outline"}
              onClick={() => setFilterStatus(st)}
              className={`capitalize text-xs font-bold rounded-xl ${
                filterStatus === st ? "bg-[#2563eb] text-white" : "border-slate-300 text-slate-700"
              }`}
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg font-black text-slate-900">Submitted Assignments ({filteredTasks.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <p className="text-center py-8 text-xs font-bold text-slate-500">Loading task submissions...</p>
          ) : filteredTasks.length === 0 ? (
            <p className="text-center py-8 text-xs font-bold text-slate-500">No task submissions found.</p>
          ) : (
            <ul className="space-y-4">
              {filteredTasks.map((t) => (
                <li key={t._id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold text-slate-900 text-base">{t.title}</p>
                      <p className="text-xs font-semibold text-slate-600">
                        Student: <strong className="text-slate-900">{t.user?.name}</strong> ({t.user?.email})
                      </p>
                      <span className="inline-block mt-1 rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-black text-[#2563eb]">
                        {t.weekNumber}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {t.status === "approved" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                        </span>
                      ) : t.status === "rejected" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-black text-red-700">
                          <XCircle className="h-3.5 w-3.5" /> Rejected
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          disabled={reviewing === t._id}
                          onClick={() => handleReview(t._id, "approved")}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl"
                        >
                          Approve
                        </Button>
                      )}
                    </div>
                  </div>

                  <a
                    href={t.submissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#2563eb] hover:underline break-all bg-slate-50 p-3 rounded-xl border border-slate-200 w-full"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    {t.submissionUrl}
                  </a>

                  {t.status === "pending" && (
                    <div className="flex items-center gap-2 pt-2">
                      <Input
                        placeholder="Rejection reason (required if rejecting)..."
                        value={rejectionNotes[t._id] || ""}
                        onChange={(e) => setRejectionNotes({ ...rejectionNotes, [t._id]: e.target.value })}
                        className="text-xs font-semibold rounded-xl border-slate-300 bg-slate-50"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={reviewing === t._id}
                        onClick={() => handleReview(t._id, "rejected")}
                        className="border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs rounded-xl shrink-0"
                      >
                        Reject Task
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
