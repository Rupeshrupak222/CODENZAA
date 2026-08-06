"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  User,
  Menu,
  X,
  LogOut,
  IndianRupee,
  Brain,
  Trophy,
  Upload,
  Coins,
  Briefcase,
  Award,
  Bell,
  MessageSquare,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo-mark";
import { SITE_CONFIG } from "@/data/site-content";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";

const baseLinks = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Overview" },
  { href: "/dashboard/profile", icon: User, label: "Profile" },
  { href: "/dashboard/internships", icon: Briefcase, label: "Internships" },
  { href: "/dashboard/certificates", icon: Award, label: "Certificates" },
  { href: "/dashboard/ai", icon: Brain, label: "AI Tools" },
  { href: "/dashboard/community", icon: MessageSquare, label: "Community" },
  { href: "/dashboard/notifications", icon: Bell, label: "Notifications" },
  { href: "/dashboard/leaderboard", icon: Trophy, label: "Leaderboard" },
  { href: "/dashboard/payments", icon: IndianRupee, label: "Payments" },
];

export function DashboardSidebar({
  mobileOpen,
  setMobileOpen,
}: {
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const links = user?.approvedByAdmin
    ? [...baseLinks, { href: "/submit-task", icon: Upload, label: "Submit Task" }]
    : baseLinks;

  const NavContent = () => (
    <>
      <div className="flex items-center gap-2 px-3 py-4 border-b border-[#ff9900]/20">
        <LogoMark size={36} />
        <div className="min-w-0">
          <p className="truncate text-xs font-bold leading-tight text-slate-900 dark:text-white">{SITE_CONFIG.name}</p>
          <p className="truncate text-[11px] text-slate-500 font-semibold">{user?.name}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/dashboard" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold transition-all",
                active
                  ? "bg-[#ff9900]/15 text-[#ff7700] border border-[#ff9900]/30 shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-[#ff9900]/10 hover:text-[#ff7700]"
              )}
            >
              <link.icon className="h-4 w-4 shrink-0 text-[#ff9900]" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[#ff9900]/20 p-3 space-y-2">
        <div className="rounded-xl bg-[#ff9900]/10 border border-[#ff9900]/25 p-3 text-center">
          <p className="flex items-center justify-center gap-1 text-xs text-slate-600 font-bold">
            <Coins className="h-3.5 w-3.5 text-[#ff9900]" /> Today
          </p>
          <p className="text-sm font-black text-[#ff7700]">
            {user?.dailyCoins ?? 0} coins · {user?.dailyXp ?? 0} XP
          </p>
          <p className="text-[11px] text-slate-500 font-semibold">
            Total: {user?.coins ?? 0} coins · {user?.xp ?? 0} XP
          </p>
        </div>
        {user?.approvedByAdmin ? (
          <p className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Approved — submit tasks unlocked
          </p>
        ) : (
          <p className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-center text-xs font-bold text-amber-600 dark:text-amber-400">
            Pending admin review
          </p>
        )}
        <Button variant="ghost" className="w-full justify-start text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#ff9900]/25 bg-[#ffffff] dark:bg-[#0f111a] text-slate-800 dark:text-white lg:flex transition-colors">
        <NavContent />
      </aside>

      <Button
        variant="ghost"
        size="icon"
        className="fixed bottom-4 right-4 z-50 lg:hidden rounded-full bg-[#ff9900] text-white shadow-xl hover:bg-[#ff7700]"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#ff9900]/30 bg-[#ffffff] dark:bg-[#0f111a] text-slate-800 dark:text-white shadow-2xl lg:hidden"
            >
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
