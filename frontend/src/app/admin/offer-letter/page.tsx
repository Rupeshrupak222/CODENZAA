"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Loader2,
  Send,
  CheckCircle2,
  Search,
  User,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

interface Student {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  selectedDomain?: string;
  approvedByAdmin?: boolean;
  badges?: string[];
  createdAt?: string;
}

export default function AdminOfferLetterPage() {
  const { user, token } = useAuthStore();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState<string | null>(null);
  const [bulkSending, setBulkSending] = useState(false);

  useEffect(() => {
    if (!token) return;
    api
      .get("/admin/users?role=student&limit=200")
      .then(({ data }) => {
        if (data.success) setStudents(data.data.users || data.data || []);
      })
      .catch(() => toast.error("Failed to load students"))
      .finally(() => setLoading(false));
  }, [token]);

  const sendOfferLetter = async (studentId: string, studentName: string, studentEmail: string) => {
    setSending(studentId);
    try {
      const { data } = await api.post("/admin/offer-letter/send", {
        studentId,
        email: studentEmail,
        name: studentName,
      });
      if (data.success) {
        toast.success(`Offer letter sent to ${studentName}!`);
        setStudents((prev) =>
          prev.map((s) => (s._id === studentId ? { ...s, badges: [...(s.badges || []), "offer_letter_sent"] } : s))
        );
      } else {
        toast.error(data.message || "Failed to send");
      }
    } catch {
      toast.error("Failed to send offer letter");
    } finally {
      setSending(null);
    }
  };

  const sendBulkOfferLetters = async () => {
    const approved = students.filter((s) => s.approvedByAdmin && !s.badges?.includes("offer_letter_sent"));
    if (approved.length === 0) {
      toast.info("No approved students without offer letters");
      return;
    }
    setBulkSending(true);
    try {
      const { data } = await api.post("/admin/offer-letter/send-bulk", {
        studentIds: approved.map((s) => s._id),
      });
      if (data.success) {
        toast.success(`Offer letters sent to ${data.data?.sent || approved.length} students!`);
        setStudents((prev) =>
          prev.map((s) =>
            approved.find((a) => a._id === s._id) ? { ...s, badges: [...(s.badges || []), "offer_letter_sent"] } : s
          )
        );
      }
    } catch {
      toast.error("Bulk send failed");
    } finally {
      setBulkSending(false);
    }
  };

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.selectedDomain || "").toLowerCase().includes(search.toLowerCase())
  );

  const approvedStudents = filtered.filter((s) => s.approvedByAdmin);
  const pendingStudents = filtered.filter((s) => !s.approvedByAdmin);

  // Pagination for approved students
  const approvedPerPage = 10;
  const [approvedPage, setApprovedPage] = useState(1);
  const totalApprovedPages = Math.ceil(approvedStudents.length / approvedPerPage);
  const paginatedApproved = approvedStudents.slice(
    (approvedPage - 1) * approvedPerPage,
    approvedPage * approvedPerPage
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <FileText className="h-6 w-6 text-blue-600" /> Offer Letters
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Send internship offer letters to approved students via email
          </p>
        </div>
        <Button
          onClick={sendBulkOfferLetters}
          disabled={bulkSending}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl h-9 px-4"
        >
          {bulkSending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Send className="h-3.5 w-3.5 mr-1" /> Send to All Approved
            </>
          )}
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search students by name, email, or domain..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-10 rounded-xl border-slate-200 text-sm"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-center">
          <p className="text-2xl font-black text-emerald-700">
            {students.filter((s) => s.badges?.includes("offer_letter_sent")).length}
          </p>
          <p className="text-[11px] font-bold text-emerald-600">Letters Sent</p>
        </div>
        <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-center">
          <p className="text-2xl font-black text-blue-700">
            {students.filter((s) => s.approvedByAdmin && !s.badges?.includes("offer_letter_sent")).length}
          </p>
          <p className="text-[11px] font-bold text-blue-600">Ready to Send</p>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-100 p-4 text-center">
          <p className="text-2xl font-black text-amber-700">
            {students.filter((s) => !s.approvedByAdmin).length}
          </p>
          <p className="text-[11px] font-bold text-amber-600">Pending Approval</p>
        </div>
      </div>

      {/* Approved Students */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-slate-900">Approved Students</h2>
            <p className="text-xs text-slate-500">Send offer letters to these students</p>
          </div>
          <p className="text-xs font-bold text-slate-500">Action</p>
        </div>
        <div className="p-4 space-y-2 max-h-[500px] overflow-y-auto">
          {paginatedApproved.length === 0 ? (
            <p className="text-center py-8 text-sm text-slate-400">No approved students found</p>
          ) : (
            paginatedApproved.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{s.name}</p>
                    <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {s.email}
                    </p>
                    {s.selectedDomain && (
                      <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded mt-1 inline-block">
                        {s.selectedDomain}
                      </span>
                    )}
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  {s.badges?.includes("offer_letter_sent") ? (
                    <>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Sent ✓
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => sendOfferLetter(s._id, s.name, s.email)}
                        disabled={sending === s._id}
                        className="text-[11px] font-bold h-8 rounded-lg px-3 border-blue-200 text-blue-600 hover:bg-blue-50"
                      >
                        {sending === s._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <>
                            <Send className="h-3 w-3 mr-1" /> Resend
                          </>
                        )}
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => sendOfferLetter(s._id, s.name, s.email)}
                      disabled={sending === s._id}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold h-8 rounded-lg px-3"
                    >
                      {sending === s._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <>
                          <Send className="h-3 w-3 mr-1" /> Send Letter
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        {/* Pagination for Approved */}
        {totalApprovedPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500">
              Page {approvedPage} of {totalApprovedPages} ({approvedStudents.length} students)
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={approvedPage <= 1}
                onClick={() => setApprovedPage((p) => p - 1)}
                className="text-xs font-bold h-7 rounded-lg"
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={approvedPage >= totalApprovedPages}
                onClick={() => setApprovedPage((p) => p + 1)}
                className="text-xs font-bold h-7 rounded-lg"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Pending Students */}
      {pendingStudents.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-black text-slate-900 text-amber-700">Pending Approval</h2>
            <p className="text-xs text-slate-500">Approve these students first before sending offer letters</p>
          </div>
          <div className="p-4 space-y-2 max-h-[300px] overflow-y-auto">
            {pendingStudents.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{s.name}</p>
                  <p className="text-[11px] text-slate-500">{s.email}</p>
                </div>
                <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
                  Needs Approval
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
