"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bell,
  Brain,
  CheckCircle2,
  Clock,
  Coins,
  GraduationCap,
  IndianRupee,
  ShieldCheck,
  TrendingUp,
  Upload,
  User,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import api from "@/lib/api";


export default function DashboardPage() {
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState<{ title: string; message: string }[]>([]);

  const domainId = user?.internshipDomain || user?.selectedDomain;
  const domainTitle =
    INTERNSHIP_DOMAINS.find((d) => d.id === domainId)?.title || domainId || "—";
  const approved = user?.approvedByAdmin;

  useEffect(() => {
    api
      .get("/users/notifications")
      .then(({ data }) => {
        if (data.success) setNotifications((data.data || []).slice(0, 5));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold md:text-3xl">
          Welcome back, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          Track your registration and approval status
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {[
          {
            label: "Profile",
            value: `${user?.profileCompletion ?? 0}%`,
            sub: "Completion",
            icon: User,
          },
          {
            label: "Domain",
            value: domainTitle.length > 18 ? `${domainTitle.slice(0, 16)}…` : domainTitle,
            sub: "Your registration",
            icon: GraduationCap,
          },
          {
            label: "Registration",
            value: "Free",
            sub: "No signup fee",
            icon: IndianRupee,
            valueClass: "text-emerald-600",
          },
          {
            label: "Today",
            value: `${user?.dailyCoins ?? 0} coins`,
            sub: `${user?.dailyXp ?? 0} XP earned today`,
            icon: Coins,
          },
          {
            label: "Status",
            value: approved ? "Approved" : "Under review",
            sub: approved ? "Task submission active" : "Admin verifying account",
            icon: approved ? CheckCircle2 : Clock,
            valueClass: approved ? "text-emerald-600" : "text-amber-600",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="border-[#2563eb]/20 shadow-xs hover:border-[#2563eb]/40 transition-all">
              <CardContent className="flex items-start gap-3.5 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
                  <stat.icon className="h-5 w-5 text-[#2563eb]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-500">{stat.label}</p>
                  <p className={`truncate text-base font-black ${stat.valueClass || "text-[#2563eb]"}`}>
                    {stat.value}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-400 truncate">{stat.sub}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="border-[#2563eb]/25 bg-gradient-to-br from-blue-50/70 via-white to-cyan-50/50 shadow-sm">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
              approved ? "bg-emerald-500/20" : "bg-amber-500/20"
            }`}
          >
            {approved ? (
              <ShieldCheck className="h-7 w-7 text-emerald-600" />
            ) : (
              <Clock className="h-7 w-7 text-amber-600" />
            )}
          </div>
          <div className="flex-1">
            {approved ? (
              <>
                <p className="text-lg font-black text-emerald-700">
                  You&apos;re Approved!
                </p>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-600">
                  You can submit your internship task assignments now. Registration was free — fee is collected on task submission.
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-black text-slate-900">Registration Under Verification</p>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-slate-600">
                  Your registration is complete. Once verified by our team, your domain task submit portal will unlock automatically.
                </p>
              </>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/dashboard/profile">
              <Button variant="outline" size="sm" className="border-slate-300 font-bold text-xs">
                Edit Profile
              </Button>
            </Link>
            {approved && (
              <Link href="/submit-task">
                <Button size="sm" className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold text-xs shadow-xs">
                  <Upload className="mr-1.5 h-3.5 w-3.5" />
                  Submit Task
                </Button>
              </Link>
            )}
            <Link href="/dashboard/ai">
              <Button variant="outline" size="sm" className="border-blue-200 text-[#2563eb] hover:bg-blue-50 font-bold text-xs">
                <Brain className="mr-1.5 h-3.5 w-3.5" />
                AI Tools
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-black text-slate-900">
              <GraduationCap className="h-5 w-5 text-[#2563eb]" />
              Track Registration Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-2.5">
            <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold">
              <span className="text-slate-500 font-bold">Full Name</span>
              <span className="font-extrabold text-slate-900">{user?.name}</span>
            </div>
            <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold">
              <span className="text-slate-500 font-bold">Email Address</span>
              <span className="font-extrabold text-slate-900">{user?.email}</span>
            </div>
            <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold">
              <span className="text-slate-500 font-bold">Enrolled Domain Track</span>
              <span className="max-w-[60%] text-right font-extrabold text-[#2563eb]">{domainTitle}</span>
            </div>
            <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold">
              <span className="text-slate-500 font-bold">Registration Status</span>
              <span className="font-extrabold text-emerald-600">Free Tier Activated</span>
            </div>
            <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold">
              <span className="text-slate-500 font-bold flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-[#2563eb]" /> XP & Daily Coins
              </span>
              <span className="font-extrabold text-slate-900">
                {user?.xp ?? 0} XP · {user?.coins ?? 0} Coins
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b border-slate-100 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-black text-slate-900">
              <TrendingUp className="h-5 w-5 text-[#2563eb]" />
              Profile Completion Progress
            </CardTitle>
            <Link href="/dashboard/profile">
              <Button variant="ghost" size="sm" className="text-xs font-bold text-[#2563eb]">
                Update
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-5 space-y-3">
            <div className="h-3 overflow-hidden rounded-full bg-slate-100 border border-slate-200">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#00c6ff]"
                initial={{ width: 0 }}
                animate={{ width: `${user?.profileCompletion ?? 0}%` }}
                transition={{ duration: 1 }}
              />
            </div>
            <p className="text-xs font-bold text-slate-500">
              Complete skills, github profile link, and resume to reach 100% completion.
            </p>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
            <CardTitle className="text-base font-black text-slate-900">Quick Navigation</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 p-5 text-xs font-extrabold text-slate-800">
            <Link href="/dashboard/internships" className="rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-[#2563eb] hover:bg-blue-50/50 transition-all flex items-center justify-between">
              <span>Internship Progress</span> →
            </Link>
            <Link href="/dashboard/certificates" className="rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-[#2563eb] hover:bg-blue-50/50 transition-all flex items-center justify-between">
              <span>My Certificates</span> →
            </Link>
            <Link href="/dashboard/notifications" className="rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-[#2563eb] hover:bg-blue-50/50 transition-all flex items-center justify-between">
              <span>All Notifications</span> →
            </Link>
            <Link href="/dashboard/community" className="rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-[#2563eb] hover:bg-blue-50/50 transition-all flex items-center justify-between">
              <span>Student Community</span> →
            </Link>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-[#2563eb]/20 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 border-b border-slate-100 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-black text-slate-900">
              <Bell className="h-5 w-5 text-[#2563eb]" />
              Latest Announcements
            </CardTitle>
            <Link href="/dashboard/notifications">
              <Button variant="ghost" size="sm" className="text-xs font-bold text-[#2563eb]">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-5 space-y-3">
            {notifications.length === 0 ? (
              <p className="text-xs font-bold text-slate-500 text-center py-4">No new notifications</p>
            ) : (
              notifications.map((n, i) => (
                <div key={i} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                  <p className="font-extrabold text-slate-900">{n.title}</p>
                  <p className="text-slate-600 font-medium mt-0.5">{n.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
