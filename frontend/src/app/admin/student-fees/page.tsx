"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Upload, Calendar, IndianRupee, CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

interface ScheduleRow {
  _id: string;
  name: string;
  email: string;
  fee: number;
  customTaskFee: number | null;
  defaultFee: number;
  paymentDueDate: string | null;
  taskPaymentStatus: string;
  isOverdue: boolean;
}

export default function AdminStudentFeesPage() {
  const { user, token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState<ScheduleRow[]>([]);
  const [defaultFee, setDefaultFee] = useState(0);
  const [upiId, setUpiId] = useState("");
  const [csv, setCsv] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFee, setEditFee] = useState("");
  const [editDue, setEditDue] = useState("");

  const load = () => {
    setLoading(true);
    api
      .get("/admin/payment-schedule")
      .then(({ data }) => {
        if (data.success) {
          setSchedule(data.data.schedule || []);
          setDefaultFee(data.data.defaultFee || 0);
          setUpiId(data.data.upiId || "");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    load();
  }, [token, user]);

  const savePlan = async (id: string) => {
    try {
      await api.patch(`/admin/users/${id}/payment-plan`, {
        customTaskFee: editFee === "" ? undefined : Number(editFee),
        paymentDueDate: editDue || undefined,
        clearCustomFee: editFee === "",
        clearDueDate: !editDue,
      });
      toast.success("Student fee updated successfully");
      setEditingId(null);
      load();
    } catch {
      toast.error("Could not save fee details");
    }
  };

  const bulkLoad = async () => {
    if (!csv.trim()) {
      toast.error("Paste or upload CSV first");
      return;
    }
    setBulkLoading(true);
    try {
      const { data } = await api.post("/admin/payment-plans/bulk", { csv });
      if (data.success) {
        toast.success(`Updated ${data.data.updated} of ${data.data.total} rows`);
        load();
      }
    } catch {
      toast.error("Bulk load failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const onCsvFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsv(String(reader.result || ""));
    reader.readAsText(file);
  };

  const formatDue = (d: string | null) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <CreditCard className="h-8 w-8 text-[#2563eb]" />
            Student Fees & Payment Schedule
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Set custom fee amounts, due dates, and bulk import payment rules via CSV.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#2563eb]/25 shadow-xs">
          <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-black text-slate-900">
              <Upload className="h-5 w-5 text-[#2563eb]" /> Bulk Load Schedule (CSV)
            </CardTitle>
            <CardDescription className="text-xs font-bold text-slate-500">
              Format: <code className="bg-slate-100 px-1 py-0.5 rounded text-[#2563eb]">email, fee, YYYY-MM-DD</code> — one per line
            </CardDescription>
          </CardHeader>

          <CardContent className="p-5 space-y-3">
            <Input
              type="file"
              accept=".csv,.txt"
              onChange={(e) => onCsvFile(e.target.files?.[0] ?? null)}
              className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold"
            />
            <textarea
              className="min-h-[100px] w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-mono text-slate-900 focus:border-[#2563eb] focus:outline-none"
              placeholder="Or paste CSV content here..."
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
            />
            <Button
              onClick={bulkLoad}
              disabled={bulkLoading}
              className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-10 rounded-xl"
            >
              {bulkLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Process Bulk Load"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/25 shadow-xs">
          <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
            <CardTitle className="text-base font-black text-slate-900">Global Fee Rules</CardTitle>
            <CardDescription className="text-xs font-bold text-slate-500">
              Current default parameters for task submissions
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 text-xs font-medium space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl border border-blue-100">
              <span className="font-bold text-slate-700">Default Total Fee:</span>
              <span className="text-base font-black text-[#2563eb]">₹{defaultFee}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-700">Configured UPI ID:</span>
              <span className="font-mono font-bold text-slate-900">{upiId || "Not set"}</span>
            </div>

            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#2563eb] hover:underline pt-2"
            >
              Update default fee & UPI credentials →
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg font-black text-slate-900">Student Fee Matrix ({schedule.length})</CardTitle>
          <CardDescription className="text-xs font-bold text-slate-500">
            Overdue unpaid fees are highlighted in red background
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
            </div>
          ) : schedule.length === 0 ? (
            <p className="text-center py-12 text-xs font-bold text-slate-500">No students registered.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-left font-extrabold text-slate-700 uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Fee (₹)</th>
                    <th className="p-4">Due Date</th>
                    <th className="p-4">Payment Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schedule.map((row) => (
                    <tr
                      key={row._id}
                      className={row.isOverdue ? "bg-red-50/60 font-semibold" : "hover:bg-slate-50/50"}
                    >
                      <td className="p-4">
                        <p className="font-extrabold text-slate-900 text-sm">{row.name}</p>
                        <p className="text-slate-500 text-xs font-semibold">{row.email}</p>
                      </td>
                      <td className="p-4 font-bold">
                        {editingId === row._id ? (
                          <Input
                            type="number"
                            className="h-8 w-28 rounded-lg text-xs"
                            value={editFee}
                            onChange={(e) => setEditFee(e.target.value)}
                            placeholder={String(row.defaultFee)}
                          />
                        ) : (
                          <>
                            ₹{row.fee}
                            {row.customTaskFee != null && (
                              <span className="ml-1.5 text-[10px] font-extrabold text-[#2563eb] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                Custom
                              </span>
                            )}
                          </>
                        )}
                      </td>
                      <td className="p-4 font-bold text-slate-700">
                        {editingId === row._id ? (
                          <Input
                            type="date"
                            className="h-8 w-36 rounded-lg text-xs"
                            value={editDue}
                            onChange={(e) => setEditDue(e.target.value)}
                          />
                        ) : (
                          formatDue(row.paymentDueDate)
                        )}
                      </td>
                      <td className="p-4 font-extrabold capitalize">
                        <span
                          className={
                            row.taskPaymentStatus === "verified"
                              ? "text-emerald-600"
                              : row.isOverdue
                              ? "text-red-600"
                              : "text-amber-600"
                          }
                        >
                          {row.taskPaymentStatus}
                          {row.isOverdue && " (Overdue)"}
                        </span>
                      </td>
                      <td className="p-4">
                        {editingId === row._id ? (
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="sm"
                              onClick={() => savePlan(row._id)}
                              className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-8 text-xs"
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingId(null)}
                              className="border-slate-300 font-bold h-8 text-xs"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingId(row._id);
                              setEditFee(
                                row.customTaskFee != null ? String(row.customTaskFee) : ""
                              );
                              setEditDue(
                                row.paymentDueDate
                                  ? new Date(row.paymentDueDate).toISOString().slice(0, 10)
                                  : ""
                              );
                            }}
                            className="border-slate-300 font-bold text-xs h-8 text-slate-800 hover:bg-slate-100"
                          >
                            Set Fee
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
