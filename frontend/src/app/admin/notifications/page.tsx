"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bell, Send, Loader2, Megaphone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";

export default function AdminNotificationsPage() {
  const [form, setForm] = useState({
    title: "",
    message: "",
    role: "student",
    link: "/dashboard/notifications",
  });
  const [sending, setSending] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post("/admin/notifications/broadcast", form);
      if (data.success) {
        toast.success(`Broadcast sent to ${data.data.sent} users!`);
        setForm({ title: "", message: "", role: "student", link: "/dashboard/notifications" });
      }
    } catch {
      toast.error("Broadcast failed");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <Bell className="h-8 w-8 text-[#2563eb]" />
            Notification Broadcast Center
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Send real-time system announcements and in-app alerts to students or recruiters.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-[#2563eb]" /> Create Platform Announcement
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Target specific user roles with instant dashboard notifications
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <form onSubmit={send} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="targetRole" className="text-xs font-extrabold text-slate-800">
                    Target User Role
                  </Label>
                  <select
                    id="targetRole"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 focus:border-[#2563eb] focus:outline-none"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="student">Students Only</option>
                    <option value="company">Companies / Recruiters Only</option>
                    <option value="">All Registered Users</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="notifTitle" className="text-xs font-extrabold text-slate-800">
                    Notification Headline
                  </Label>
                  <Input
                    id="notifTitle"
                    placeholder="e.g. New Week 2 Domain Tasks Now Available!"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="notifMessage" className="text-xs font-extrabold text-slate-800">
                    Detailed Message
                  </Label>
                  <textarea
                    id="notifMessage"
                    rows={4}
                    placeholder="Write announcement body..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-medium focus:border-[#2563eb] focus:outline-none"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="notifLink" className="text-xs font-extrabold text-slate-800">
                    Click Destination URL / Route (Optional)
                  </Label>
                  <Input
                    id="notifLink"
                    placeholder="e.g. /dashboard or /internships"
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={sending}
                  className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-xs gap-2"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Broadcast Alert <Send className="h-3.5 w-3.5" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <Card className="border-slate-200 shadow-xs">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-black text-slate-900">Delivery Channels</CardTitle>
            </CardHeader>
            <CardContent className="p-5 text-xs font-medium space-y-3 text-slate-600">
              <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                <span className="font-bold">In-App Live Bell Alerts: Enabled</span>
              </div>
              <p>
                In-app notifications appear instantly in the top header and student portal notifications page.
              </p>
              <p className="text-slate-500 font-semibold pt-1">
                SMTP Email and SMS gateways can be integrated in <code>backend/src/utils/email.ts</code> for transactional delivery.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
