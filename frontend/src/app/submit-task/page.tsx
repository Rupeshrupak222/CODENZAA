"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/page-shell";
import { RequireAuth } from "@/components/auth/require-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Upload, IndianRupee, CheckCircle2, Clock, Lock } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import { usePaymentFlow } from "@/hooks/use-payment-flow";

interface TaskRow {
  _id: string;
  weekNumber: string;
  title: string;
  status: string;
  createdAt: string;
}

interface AssignedTask {
  _id: string;
  weekNumber: string;
  title: string;
  description?: string;
  dueDate?: string;
  feeAmount?: number;
}

function SubmitTaskForm() {
  const { user, updateUser } = useAuthStore();
  const { loading: paymentLoading, paying, status, pay, taskPaid } = usePaymentFlow();
  const [submitting, setSubmitting] = useState(false);
  const [myTasks, setMyTasks] = useState<TaskRow[]>([]);
  const [assignedTasks, setAssignedTasks] = useState<AssignedTask[]>([]);
  const [form, setForm] = useState({
    weekNumber: "",
    title: "",
    submissionUrl: "",
    notes: "",
    domain: user?.internshipDomain || user?.selectedDomain || "",
    linkedin: "",
    github: "",
    resumeUrl: "",
  });

  const approved = user?.approvedByAdmin;
  const taskFee = status?.fees.taskFee ?? 0;
  const needsPayment = status && !taskPaid;

  useEffect(() => {
    if (!approved) return;
    api.get("/users/tasks/me").then(({ data }) => {
      if (data.success) setMyTasks(data.data || []);
    }).catch(() => {});
    api
      .get("/users/domain-tasks", {
        params: { domainId: form.domain },
      })
      .then(({ data }) => {
        if (data.success) setAssignedTasks(data.data.tasks || []);
      })
      .catch(() => {});
  }, [approved, form.domain]);

  const pickAssignedTask = (t: AssignedTask) => {
    setForm((f) => ({
      ...f,
      weekNumber: t.weekNumber,
      title: t.title,
      notes: t.description || f.notes,
    }));
    toast.info(`Selected task: ${t.title}`);
  };

  if (!approved) {
    return (
      <div className="mx-auto max-w-lg text-center space-y-4 py-16 px-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 border border-amber-200">
          <Lock className="h-8 w-8 text-amber-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Task Submission Locked</h2>
        <p className="text-sm font-medium text-slate-600 leading-relaxed">
          Task submissions unlock automatically once an admin verifies your student account.
          Check your student portal dashboard for real-time status.
        </p>
        <Link href="/dashboard">
          <Button className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl px-6">
            Return to Student Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (needsPayment) {
      const paid = await pay("task");
      if (!paid) return;
    }

    setSubmitting(true);
    try {
      await api.patch("/users/profile", {
        linkedin: form.linkedin,
        github: form.github,
        resumeUrl: form.resumeUrl,
      });

      const { data } = await api.post("/users/tasks/submit", {
        weekNumber: form.weekNumber,
        title: form.title,
        submissionUrl: form.submissionUrl,
        notes: form.notes,
        domain: form.domain,
      });

      if (data.success) {
        updateUser({ xp: (user.xp || 0) + 25, coins: (user.coins || 0) + 10 });
        toast.success("Task submitted! Mentors will review within 48 hours.");
        setMyTasks((prev) => [data.data, ...prev]);
        setForm({
          weekNumber: "",
          title: "",
          submissionUrl: "",
          notes: "",
          domain: form.domain,
          linkedin: form.linkedin,
          github: form.github,
          resumeUrl: form.resumeUrl,
        });
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || "Failed to submit task");
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel = needsPayment
    ? `Pay ₹${taskFee} & Submit Task`
    : submitting
      ? "Submitting..."
      : "Submit Task";

  return (
    <div className="mx-auto max-w-xl space-y-6 p-4">
      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5">
        <div className="flex items-start gap-3">
          <IndianRupee className="mt-0.5 h-6 w-6 shrink-0 text-[#2563eb]" />
          <div>
            <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
              Zero Signup Fee — <span className="text-emerald-600">Free Registration</span>
            </h2>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              Account: <strong>{user?.email}</strong>. Evaluation fee (₹{taskFee || 0}) is charged only upon submitting final domain tasks.
            </p>
            {taskPaid && (
              <p className="mt-2 flex items-center gap-1 text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 w-fit">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Evaluation Fee Verified — Ready to Submit
              </p>
            )}
          </div>
        </div>
      </div>

      {assignedTasks.length > 0 && (
        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
            <CardTitle className="text-base font-black text-slate-900">Assigned Domain Schedule</CardTitle>
            <CardDescription className="text-xs font-bold text-slate-500">
              Click any assigned week below to auto-populate form
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-2">
            {assignedTasks.map((t) => (
              <button
                key={t._id}
                type="button"
                onClick={() => pickAssignedTask(t)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:border-[#2563eb] hover:bg-blue-50/50 transition-all"
              >
                <p className="font-extrabold text-[#2563eb] text-sm">
                  {t.weekNumber} — {t.title}
                </p>
                {t.description && (
                  <p className="mt-1 text-xs font-medium text-slate-600 line-clamp-2">{t.description}</p>
                )}
                <p className="mt-1 text-[11px] font-semibold text-slate-500">
                  {t.dueDate &&
                    `Due Date: ${new Date(t.dueDate).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}`}
                  {t.feeAmount != null && t.feeAmount > 0 && ` • Fee: ₹${t.feeAmount}`}
                </p>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      {myTasks.length > 0 && (
        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
            <CardTitle className="text-base font-black text-slate-900">Your Submissions</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-2">
            {myTasks.map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold"
              >
                <div>
                  <p className="font-extrabold text-slate-900">{t.title}</p>
                  <p className="text-slate-500">{t.weekNumber}</p>
                </div>
                <span
                  className={
                    t.status === "approved"
                      ? "text-emerald-600 font-extrabold flex items-center gap-1"
                      : t.status === "rejected"
                        ? "text-red-600 font-extrabold"
                        : "text-amber-600 font-extrabold flex items-center gap-1"
                  }
                >
                  {t.status === "approved" && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {t.status === "pending" && <Clock className="h-3.5 w-3.5" />}
                  <span className="capitalize">{t.status}</span>
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="border-[#2563eb]/25 shadow-sm">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
          <CardTitle className="flex items-center gap-2 text-lg font-black text-slate-900">
            <Upload className="h-5 w-5 text-[#2563eb]" />
            Submit Internship Assignment
          </CardTitle>
          <CardDescription className="text-xs font-bold text-slate-500">
            Provide your live GitHub, Google Drive, or Demo URL below
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-800 block">Internship Domain</label>
              <select
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 focus:border-[#2563eb] focus:outline-none"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
              >
                {INTERNSHIP_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
              <p className="text-xs font-extrabold text-[#2563eb] uppercase tracking-wider">
                Student Profile Links (Required for evaluation)
              </p>
              <Input
                placeholder="LinkedIn Profile URL"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                className="rounded-xl border-slate-300 bg-white text-xs font-semibold focus:border-[#2563eb]"
                required
              />
              <Input
                placeholder="GitHub Profile URL"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
                className="rounded-xl border-slate-300 bg-white text-xs font-semibold focus:border-[#2563eb]"
                required
              />
              <Input
                placeholder="Resume Drive / PDF Link"
                value={form.resumeUrl}
                onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                className="rounded-xl border-slate-300 bg-white text-xs font-semibold focus:border-[#2563eb]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-800 block">Week Number</label>
              <Input
                placeholder="e.g. Week 1 or Week 4 — Final"
                value={form.weekNumber}
                onChange={(e) => setForm({ ...form, weekNumber: e.target.value })}
                className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-800 block">Assignment Title</label>
              <Input
                placeholder="Task title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-800 block">Project Submission URL</label>
              <Input
                placeholder="GitHub Repository / Google Drive / Live URL"
                value={form.submissionUrl}
                onChange={(e) => setForm({ ...form, submissionUrl: e.target.value })}
                className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-800 block">Notes for Evaluator (Optional)</label>
              <textarea
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-medium focus:border-[#2563eb] focus:outline-none min-h-[80px]"
                placeholder="Notes for mentor..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-xs"
              disabled={submitting || paying || paymentLoading}
            >
              {paying || submitting ? "Processing..." : submitLabel}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SubmitTaskPage() {
  return (
    <PageShell>
      <RequireAuth>
        <SubmitTaskForm />
      </RequireAuth>
    </PageShell>
  );
}
