"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Lock,
  Send,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth-store";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import api from "@/lib/api";

interface DomainTask {
  _id: string;
  weekNumber: string;
  title: string;
  description: string;
  dueDate?: string;
  domainId?: string;
}

interface TaskSubmission {
  _id: string;
  weekNumber: string;
  title: string;
  submissionUrl: string;
  status: "pending" | "approved" | "rejected";
  adminNote?: string;
  domain?: string;
  createdAt: string;
}

interface EnrolledDomain {
  domainId: string;
  title: string;
  duration: string;
}

export default function AssignmentsPage() {
  const { user } = useAuthStore();
  const [enrolledDomains, setEnrolledDomains] = useState<EnrolledDomain[]>([]);
  const [tasksByDomain, setTasksByDomain] = useState<Record<string, DomainTask[]>>({});
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<DomainTask | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [form, setForm] = useState({ projectName: "", link: "" });
  const [activeDomainId, setActiveDomainId] = useState<string>("");

  // Current domain info
  const activeDomainInfo = enrolledDomains.find((d) => d.domainId === activeDomainId);
  const domain = INTERNSHIP_DOMAINS.find((d) => d.id === activeDomainId);
  const domainTitle = domain?.title || activeDomainInfo?.title || activeDomainId || "Not Selected";
  const courseDuration = domain?.duration || activeDomainInfo?.duration || "6 weeks";

  // Tasks for the active domain
  const domainTasks = tasksByDomain[activeDomainId] || [];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allTasksRes, subsRes] = await Promise.all([
          api.get("/users/domain-tasks/all"),
          api.get("/users/tasks/me"),
        ]);

        if (allTasksRes.data.success) {
          const data = allTasksRes.data.data;
          setEnrolledDomains(data.enrolledDomains || []);
          setTasksByDomain(data.tasksByDomain || {});

          // Set first enrolled domain as active by default
          if (data.enrolledDomains?.length > 0) {
            const primaryDomain = user?.internshipDomain || user?.selectedDomain;
            const found = data.enrolledDomains.find(
              (d: EnrolledDomain) => d.domainId === primaryDomain
            );
            setActiveDomainId(found ? found.domainId : data.enrolledDomains[0].domainId);
          }
        }

        if (subsRes.data.success) setSubmissions(subsRes.data.data || []);
      } catch {
        toast.error("Failed to load assignments");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.internshipDomain, user?.selectedDomain]);

  // Get submission matching by weekNumber AND domain
  const getSubmission = (weekNumber: string) =>
    submissions.find(
      (s) => s.weekNumber === weekNumber && (s.domain === activeDomainId || !s.domain)
    );

  // Check if all weeks are submitted (approved or pending)
  const totalWeeks = domainTasks.length;
  const submittedWeeks = domainTasks.filter((t) => {
    const sub = getSubmission(t.weekNumber);
    return sub && (sub.status === "approved" || sub.status === "pending");
  });
  const allWeeksSubmitted = totalWeeks > 0 && submittedWeeks.length === totalWeeks;
  const allApproved = totalWeeks > 0 && domainTasks.every((t) => getSubmission(t.weekNumber)?.status === "approved");

  // Check if previous week is submitted (sequential unlock)
  const canSubmitWeek = (weekNum: string): boolean => {
    const weekIdx = domainTasks.findIndex((t) => t.weekNumber === weekNum);
    if (weekIdx === 0) return true;
    const prevTask = domainTasks[weekIdx - 1];
    if (!prevTask) return true;
    const prevSub = getSubmission(prevTask.weekNumber);
    return !!prevSub && (prevSub.status === "approved" || prevSub.status === "pending");
  };

  const handleSubmit = async () => {
    if (!selectedTask || !form.link.trim()) {
      toast.error("Please enter your submission link");
      return;
    }
    if (!form.projectName.trim()) {
      toast.error("Please enter your project name");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/users/tasks/submit", {
        weekNumber: selectedTask.weekNumber,
        title: `${form.projectName.trim()} — ${selectedTask.title}`,
        submissionUrl: form.link.trim(),
        notes: `Course: ${domainTitle}`,
        domain: activeDomainId,
      });
      if (data.success) {
        toast.success("Assignment submitted successfully!");
        setSubmissions((prev) => [data.data, ...prev]);
        setSubmitModalOpen(false);
        setForm({ projectName: "", link: "" });
        setSelectedTask(null);
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Submission failed";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const openSubmitModal = (task: DomainTask) => {
    setSelectedTask(task);
    setForm({ projectName: "", link: "" });
    setSubmitModalOpen(true);
  };

  // Razorpay payment for certificate
  const handlePayForCertificate = async () => {
    setPaying(true);
    try {
      const { data } = await api.post("/payments/create-order", { phase: "task" });
      if (!data.success) {
        toast.error(data.message || "Cannot create payment order");
        setPaying(false);
        return;
      }

      const { orderId, amount, currency, keyId, paymentId, manualMode } = data.data;

      if (!keyId || manualMode) {
        toast.info("Razorpay not configured. Contact admin for manual payment.");
        setPaying(false);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        const options = {
          key: keyId,
          amount: amount * 100,
          currency,
          name: "Codenza",
          description: "Certificate Fee — " + domainTitle,
          order_id: orderId,
          handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
            try {
              const confirmRes = await api.post("/payments/confirm", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                paymentId,
              });
              if (confirmRes.data.success) {
                toast.success("Payment successful! Certificate will be issued shortly.");
                setCertModalOpen(false);
              }
            } catch {
              toast.error("Payment verification failed. Contact support.");
            }
          },
          prefill: {
            name: user?.name || "",
            email: user?.email || "",
            contact: user?.phone || "",
          },
          theme: { color: "#2563eb" },
          modal: {
            ondismiss: () => { setPaying(false); },
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        setPaying(false);
      };
      document.body.appendChild(script);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Payment failed";
      toast.error(msg);
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-600" />
            Weekly Assignments
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {domainTitle} · {courseDuration} · {totalWeeks} weeks
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500" /> Approved
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Pending
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> Locked
          </span>
        </div>
      </div>

      {/* Course Selector Tabs — shown when enrolled in multiple courses */}
      {enrolledDomains.length > 1 && (
        <div className="rounded-xl border border-slate-100 bg-white p-2 shadow-sm">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {enrolledDomains.map((ed) => {
              const d = INTERNSHIP_DOMAINS.find((dom) => dom.id === ed.domainId);
              const label = d?.title || ed.title;
              const isActive = ed.domainId === activeDomainId;
              const courseTasks = tasksByDomain[ed.domainId] || [];
              const courseSubmittedCount = courseTasks.filter((t) =>
                submissions.find(
                  (s) => s.weekNumber === t.weekNumber && (s.domain === ed.domainId || !s.domain) && (s.status === "approved" || s.status === "pending")
                )
              ).length;

              return (
                <button
                  key={ed.domainId}
                  onClick={() => setActiveDomainId(ed.domainId)}
                  className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-blue-50 text-blue-700 border border-blue-200 shadow-sm"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-800 border border-transparent"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate max-w-[150px]">{label}</span>
                  {courseTasks.length > 0 && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"
                    }`}>
                      {courseSubmittedCount}/{courseTasks.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-medium text-slate-700">Progress</span>
          <span className="font-bold text-blue-600">
            {submittedWeeks.length} / {totalWeeks} weeks submitted
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-500"
            style={{ width: totalWeeks > 0 ? `${(submittedWeeks.length / totalWeeks) * 100}%` : "0%" }}
          />
        </div>
      </div>

      {/* Week-wise Task List */}
      {domainTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-white p-12 text-center shadow-sm">
          <BookOpen className="h-12 w-12 text-slate-200 mx-auto mb-4" />
          <p className="text-base font-semibold text-slate-700">No assignments yet</p>
          <p className="text-sm text-slate-500 mt-1">Admin will assign weekly tasks soon</p>
        </div>
      ) : (
        <div className="space-y-3">
          {domainTasks.map((task, index) => {
            const sub = getSubmission(task.weekNumber);
            const unlocked = canSubmitWeek(task.weekNumber);

            return (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className={`rounded-xl border bg-white p-4 sm:p-5 shadow-sm transition-all ${
                  sub?.status === "approved"
                    ? "border-green-200"
                    : sub?.status === "pending"
                    ? "border-amber-200"
                    : unlocked
                    ? "border-slate-100 hover:shadow-md"
                    : "border-slate-100 opacity-60"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Week Badge */}
                    <div className={`h-11 w-11 rounded-xl flex flex-col items-center justify-center text-xs font-bold shrink-0 ${
                      sub?.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : sub?.status === "pending"
                        ? "bg-amber-100 text-amber-700"
                        : sub?.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : unlocked
                        ? "bg-blue-50 text-blue-600"
                        : "bg-slate-100 text-slate-400"
                    }`}>
                      <span className="text-[9px] leading-none">WEEK</span>
                      <span className="text-base font-bold leading-tight">{task.weekNumber}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <BookOpen className="h-3 w-3" /> {domainTitle}
                        </span>
                        {task.dueDate && (
                          <span className="text-[11px] text-slate-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                        {sub && (
                          <a
                            href={sub.submissionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-blue-600 flex items-center gap-1 hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" /> View Submission
                          </a>
                        )}
                      </div>
                      {sub?.adminNote && (
                        <p className="text-xs text-red-600 bg-red-50 rounded-md px-2 py-1 mt-2 inline-block">
                          Feedback: {sub.adminNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status / Action */}
                  <div className="shrink-0">
                    {sub?.status === "approved" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1.5 rounded-lg">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Done
                      </span>
                    ) : sub?.status === "pending" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1.5 rounded-lg">
                        <Clock className="h-3.5 w-3.5" /> Reviewing
                      </span>
                    ) : sub?.status === "rejected" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-8 border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => openSubmitModal(task)}
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" /> Resubmit
                      </Button>
                    ) : unlocked ? (
                      <Button
                        size="sm"
                        className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={() => openSubmitModal(task)}
                      >
                        <Send className="h-3.5 w-3.5 mr-1" /> Submit
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 bg-slate-50 px-2.5 py-1.5 rounded-lg">
                        <Lock className="h-3.5 w-3.5" /> Locked
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Certificate CTA — shows after all weeks submitted */}
      {allWeeksSubmitted && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 to-cyan-50 p-6 text-center shadow-sm"
        >
          <Award className="h-12 w-12 text-emerald-600 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">
            {allApproved ? "🎉 All Assignments Approved!" : "All Assignments Submitted!"}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {allApproved
              ? "Congratulations! Pay now to get your verified certificate from Codenza."
              : "Your submissions are under review. Once all are approved, you can pay for your certificate."}
          </p>
          {allApproved && user?.taskPaymentStatus !== "paid" && user?.taskPaymentStatus !== "verified" && (
            <Button
              className="mt-4 h-11 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md"
              onClick={() => setCertModalOpen(true)}
              disabled={paying}
            >
              {paying ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Award className="h-4 w-4 mr-2" />}
              Pay for Certificate
            </Button>
          )}
          {(user?.taskPaymentStatus === "paid" || user?.taskPaymentStatus === "verified") && (
            <p className="mt-4 text-sm font-semibold text-emerald-700 flex items-center justify-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> Payment Complete — Certificate will be issued soon!
            </p>
          )}
        </motion.div>
      )}

      {/* Submit Modal */}
      <AnimatePresence>
        {submitModalOpen && selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setSubmitModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">Submit Assignment</h3>
                <button
                  onClick={() => setSubmitModalOpen(false)}
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Task Info */}
                <div className="rounded-lg bg-blue-50 border border-blue-100 p-3">
                  <p className="text-[11px] text-blue-600 font-medium">Week {selectedTask.weekNumber} Assignment</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{selectedTask.title}</p>
                </div>

                {/* Course Name (read-only) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Course Name</label>
                  <Input
                    value={domainTitle}
                    disabled
                    className="h-10 rounded-lg border-slate-200 text-sm bg-slate-50 text-slate-600"
                  />
                </div>

                {/* Project Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Project Name *</label>
                  <Input
                    placeholder="e.g. AI Chatbot, Portfolio Website"
                    value={form.projectName}
                    onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                    className="h-10 rounded-lg border-slate-200 text-sm focus:border-blue-500"
                  />
                </div>

                {/* Submission Link */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">GitHub / Project Link *</label>
                  <Input
                    type="url"
                    placeholder="https://github.com/yourname/project"
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                    className="h-10 rounded-lg border-slate-200 text-sm focus:border-blue-500"
                  />
                  <p className="text-[11px] text-slate-400">GitHub repo, Google Drive, Vercel URL, or any project link</p>
                </div>

                <Button
                  className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" /> Submit Assignment
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Certificate Payment Modal */}
      <AnimatePresence>
        {certModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setCertModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 text-center"
            >
              <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Get Your Certificate</h3>
              <p className="text-sm text-slate-500 mt-2">
                Pay the certificate fee to receive your verified completion certificate for
              </p>
              <p className="text-sm font-bold text-blue-600 mt-1">{domainTitle}</p>

              <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 p-3">
                <p className="text-xs text-slate-500">Certificate Fee</p>
                <p className="text-2xl font-bold text-slate-900">₹999</p>
                <p className="text-[11px] text-slate-400">One-time payment · Secure Razorpay</p>
              </div>

              <div className="flex gap-3 mt-5">
                <Button
                  variant="outline"
                  className="flex-1 h-10 text-sm rounded-lg"
                  onClick={() => setCertModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-lg"
                  onClick={handlePayForCertificate}
                  disabled={paying}
                >
                  {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : "Pay Now"}
                </Button>
              </div>

              <p className="text-[10px] text-slate-400 mt-3">
                🔒 Powered by Razorpay · 100% Secure Payment
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
