"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Settings, Save, CreditCard, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

export default function AdminSettingsPage() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    internshipTotalFee: 999,
    supportEmail: "rupeshrupak609@gmail.com",
    supportPhone: "",
    address: "Jaipur, Rajasthan, India",
    razorpayEnabled: true,
    upiId: "",
    upiPayeeName: "Codenza",
    paymentInstructions:
      "Pay via UPI using the ID below, then submit your transaction ID for verification.",
  });

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    api
      .get("/admin/settings")
      .then(({ data }) => {
        if (data.success) {
          const s = data.data.settings;
          setForm({
            internshipTotalFee: s.internshipTotalFee,
            supportEmail: s.supportEmail,
            supportPhone: s.supportPhone || "",
            address: s.address,
            razorpayEnabled: s.razorpayEnabled,
            upiId: s.upiId || "",
            upiPayeeName: s.upiPayeeName || "Codenza",
            paymentInstructions: s.paymentInstructions || "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, [token, user, router]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put("/admin/settings", {
        ...form,
        registrationFeePercent: 0,
        taskFeePercent: 100,
      });
      if (data.success) toast.success("Settings updated — 100% charged on task submit");
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <Settings className="h-8 w-8 text-[#2563eb]" />
            Global Platform Settings — Codenza
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Configure fee structures, manual UPI payment gateways, and support details.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[#2563eb]" /> General & Fee Parameters
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Students pay only when submitting their final task. Registration is 100% free.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <form onSubmit={save} className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="totalFee" className="text-xs font-extrabold text-slate-800">
                    Default Internship Task Fee (₹)
                  </Label>
                  <Input
                    id="totalFee"
                    type="number"
                    min={0}
                    value={form.internshipTotalFee}
                    onChange={(e) => setForm({ ...form, internshipTotalFee: Number(e.target.value) })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="supEmail" className="text-xs font-extrabold text-slate-800">
                      Support Email Address
                    </Label>
                    <Input
                      id="supEmail"
                      value={form.supportEmail}
                      onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                      className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="supAddress" className="text-xs font-extrabold text-slate-800">
                      Headquarters Address
                    </Label>
                    <Input
                      id="supAddress"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                      required
                    />
                  </div>
                </div>

                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-extrabold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.razorpayEnabled}
                    onChange={(e) => setForm({ ...form, razorpayEnabled: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-[#2563eb] focus:ring-[#2563eb]"
                  />
                  Enable Online Razorpay Gateway Checkout
                </label>

                <div className="border-t border-slate-200 pt-5 space-y-4">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-800">
                    UPI Configuration (Manual Payments)
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="upiId" className="text-xs font-extrabold text-slate-800">
                        Target UPI ID
                      </Label>
                      <Input
                        id="upiId"
                        value={form.upiId}
                        onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                        placeholder="e.g. codenza@upi"
                        className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="payeeName" className="text-xs font-extrabold text-slate-800">
                        Displayed Payee Name
                      </Label>
                      <Input
                        id="payeeName"
                        value={form.upiPayeeName}
                        onChange={(e) => setForm({ ...form, upiPayeeName: e.target.value })}
                        placeholder="e.g. Codenza Tech"
                        className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="payInstructions" className="text-xs font-extrabold text-slate-800">
                      Payment Instructions
                    </Label>
                    <textarea
                      id="payInstructions"
                      rows={3}
                      value={form.paymentInstructions}
                      onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-medium focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-xs gap-2"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Save Settings <Save className="h-4 w-4" /></>}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-black text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#2563eb]" /> Payment Policy Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 text-xs font-medium text-slate-600 space-y-2 leading-relaxed">
              <p>
                <strong>Zero Registration Cost:</strong> Students enroll in courses and internships for free.
              </p>
              <p>
                <strong>Evaluation & Certificate Fee:</strong> Collected only when submitting weekly domain assignments or final project evaluation.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
