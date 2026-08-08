"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart3, TrendingUp, IndianRupee, Award, Briefcase } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import api from "@/lib/api";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    revenue: 0,
    certificatesIssued: 0,
    activeInternships: 0,
    userGrowth: [] as { _id: string; count: number }[],
    usersByRole: [] as { _id: string; count: number }[],
  });

  useEffect(() => {
    api.get("/admin/stats").then(({ data }) => {
      if (data.success) setStats(data.data);
    });
  }, []);

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <BarChart3 className="h-8 w-8 text-[#2563eb]" />
            Analytics & Reports
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Platform performance metrics, user registration trajectory, and financial overview.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Accounts", value: stats.totalUsers, icon: TrendingUp, color: "text-[#2563eb]", bg: "bg-blue-50" },
          { label: "Revenue (₹)", value: `₹${stats.revenue.toLocaleString()}`, icon: IndianRupee, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Certificates Issued", value: stats.certificatesIssued, icon: Award, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Active Internships", value: stats.activeInternships, icon: Briefcase, color: "text-cyan-600", bg: "bg-cyan-50" },
        ].map((s) => (
          <Card key={s.label} className="border-[#2563eb]/20 shadow-xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-slate-500">{s.label}</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{s.value}</p>
              </div>
              <div className={`h-12 w-12 rounded-xl ${s.bg} flex items-center justify-center`}>
                <s.icon className={`h-6 w-6 ${s.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
            <CardTitle className="text-base font-black text-slate-900">User Growth Trajectory</CardTitle>
            <CardDescription className="text-xs font-bold text-slate-500">New student registrations over time</CardDescription>
          </CardHeader>
          <CardContent className="p-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="_id" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#cbd5e1' }} />
                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
            <CardTitle className="text-base font-black text-slate-900">Accounts by Role</CardTitle>
            <CardDescription className="text-xs font-bold text-slate-500">Student vs Admin vs Recruiter breakdown</CardDescription>
          </CardHeader>
          <CardContent className="p-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.usersByRole}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="_id" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#cbd5e1' }} />
                <Bar dataKey="count" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
