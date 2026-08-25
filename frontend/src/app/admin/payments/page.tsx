"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Check, X, IndianRupee, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import api, { getApiOrigin } from "@/lib/api";

interface PaymentRow {
  _id: string;
  amount: number;
  phase: string;
  status: string;
  verificationStatus: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  metadata?: {
    manualTransactionId?: string;
    studentNote?: string;
    proofUrl?: string;
  };
  user: { name: string; email: string; selectedDomain?: string };
  createdAt: string;
}

export default function AdminPaymentsPage() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [filter, setFilter] = useState("pending");
  const apiOrigin = getApiOrigin();

  const load = () => {
    setLoading(true);
    api
      .get("/admin/payments", { params: { status: filter === "all" ? undefined : filter } })
      .then(({ data }) => {
        if (data.success) setPayments(data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    load();
  }, [token, user, filter]);

  const verify = async (id: string, action: "approve" | "reject") => {
    setVerifyingId(id);
    try {
      await api.patch(`/admin/payments/${id}/verify`, { action });
      toast.success(action === "approve" ? "Payment verified & approved" : "Payment rejected");
      load();
    } catch {
      toast.error("Action failed");
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <IndianRupee className="h-8 w-8 text-[#2563eb]" />
            Payment Verification
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Review UPI transaction IDs, verify uploaded receipts, and approve student task fees.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-9 font-bold rounded-lg border-blue-200 text-blue-700 hover:bg-blue-50"
            onClick={() => router.push("/admin/payments/history")}
          >
            <IndianRupee className="h-3.5 w-3.5 mr-1" /> Payment History
          </Button>
          <select
            className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 focus:border-[#2563eb] focus:outline-none shadow-2xs"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="pending">Pending Verification</option>
            <option value="approved">Approved Payments</option>
            <option value="rejected">Rejected Payments</option>
            <option value="all">All Transactions</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
        </div>
      ) : payments.length === 0 ? (
        <Card className="border-[#2563eb]/20 p-12 text-center shadow-xs">
          <p className="text-sm font-bold text-slate-500">No payment records found in this status filter.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {payments.map((p) => (
            <Card key={p._id} className="border-slate-200 shadow-xs hover:border-[#2563eb]/30 transition-all flex flex-col justify-between">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base font-extrabold text-slate-900">{p.user?.name || "Student"}</CardTitle>
                    <CardDescription className="text-xs font-semibold text-slate-500">{p.user?.email}</CardDescription>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wider ${
                      p.verificationStatus === "approved"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : p.verificationStatus === "rejected"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {p.verificationStatus}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-3 text-xs font-medium">
                <div className="flex items-center justify-between bg-blue-50/60 rounded-xl p-3 border border-blue-100">
                  <span className="font-bold text-slate-700">Amount Paid:</span>
                  <span className="text-lg font-black text-[#2563eb]">₹{p.amount}</span>
                </div>

                <div className="space-y-1 text-slate-600 font-semibold">
                  <p>Order ID: <code className="font-mono text-slate-900">{p.razorpayOrderId}</code></p>
                  {p.razorpayPaymentId && (
                    <p>Razorpay ID: <code className="font-mono text-slate-900">{p.razorpayPaymentId}</code></p>
                  )}
                  {p.metadata?.manualTransactionId && (
                    <p className="text-slate-900 font-black">
                      UPI UTR / TXN ID: <span className="text-[#2563eb] font-mono bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">{p.metadata.manualTransactionId}</span>
                    </p>
                  )}
                  {p.user?.selectedDomain && (
                    <p>Domain Track: <strong className="text-slate-900">{p.user.selectedDomain}</strong></p>
                  )}
                </div>

                {p.metadata?.proofUrl && (
                  <a
                    href={
                      p.metadata.proofUrl.startsWith("http")
                        ? p.metadata.proofUrl
                        : `${apiOrigin}${p.metadata.proofUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-[#2563eb] hover:underline pt-1"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> View Payment Receipt Screenshot
                  </a>
                )}

                {p.verificationStatus === "pending" && (
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <Button
                      size="sm"
                      disabled={verifyingId === p._id}
                      onClick={() => verify(p._id, "approve")}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs gap-1"
                    >
                      <Check className="h-4 w-4" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={verifyingId === p._id}
                      onClick={() => verify(p._id, "reject")}
                      className="flex-1 border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs gap-1"
                    >
                      <X className="h-4 w-4" /> Reject
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
