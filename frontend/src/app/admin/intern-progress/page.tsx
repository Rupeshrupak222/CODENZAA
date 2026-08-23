"use client";

import { useEffect, useState } from "react";
import { TrendingUp, CheckCircle2, Clock, Zap, Coins } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import api from "@/lib/api";

interface InternUser {
  _id: string;
  name: string;
  email: string;
  xp?: number;
  coins?: number;
  profileCompletion?: number;
  approvedByAdmin?: boolean;
}

export default function AdminInternProgressPage() {
  const [interns, setInterns] = useState<InternUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/users")
      .then(({ data }) => {
        if (data.success) setInterns((data.data || []).filter((u: InternUser) => u.approvedByAdmin));
      })
      .catch(() => toast.error("Failed to fetch intern progress"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
          <TrendingUp className="h-7 w-7 text-[#2563eb]" />
          Intern Progress Tracker
        </h1>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          Monitor active intern achievements, daily coins, earned XP, and domain milestone progress.
        </p>
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg font-black text-slate-900">Approved Active Interns</CardTitle>
          <CardDescription className="text-xs font-bold text-slate-500">
            Real-time telemetry on student course and domain task progress
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <p className="text-center py-6 text-xs font-bold text-slate-500">Loading intern progress...</p>
          ) : interns.length === 0 ? (
            <p className="text-center py-6 text-xs font-bold text-slate-500">No active approved interns found.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {interns.map((intern) => (
                <div key={intern._id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs hover:border-[#2563eb]/40 transition">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-slate-900 text-base">{intern.name}</p>
                      <p className="text-xs font-semibold text-slate-500">{intern.email}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-black text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> Active
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-500">Profile Completion</span>
                      <span className="text-[#2563eb]">{intern.profileCompletion ?? 0}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#00c6ff]"
                        style={{ width: `${intern.profileCompletion ?? 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-extrabold">
                    <span className="flex items-center gap-1 text-slate-700">
                      <Zap className="h-3.5 w-3.5 text-[#2563eb]" /> {intern.xp ?? 0} XP
                    </span>
                    <span className="flex items-center gap-1 text-slate-700">
                      <Coins className="h-3.5 w-3.5 text-amber-500" /> {intern.coins ?? 0} Coins
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
