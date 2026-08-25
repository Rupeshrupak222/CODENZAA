"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  FileText,
  IndianRupee,
  Brain,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  Send,
  Phone,
  UserCog,
  TrendingUp,
  Settings,
  LogOut,
  Award,
  Bell,
  BarChart3,
  Receipt,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";

export const adminLinks = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard", section: "main" },
  { href: "/admin/enrollments", icon: UserCheck, label: "Student Enrollment", section: "main" },
  { href: "/admin/offer-letter", icon: FileText, label: "Offer Letter", section: "main" },
  { href: "/admin/payments", icon: IndianRupee, label: "Payments", section: "main" },
  { href: "/admin/payments/history", icon: Receipt, label: "Payment History", section: "main" },
  { href: "/admin/ai-settings", icon: Brain, label: "AI Analyzer", section: "main" },
  { href: "/admin/task-submissions", icon: ClipboardCheck, label: "Assignments", section: "main" },
  { href: "/admin/assignments", icon: ClipboardList, label: "Assign Tasks", section: "main" },
  { href: "/admin/domain-tasks", icon: GraduationCap, label: "Quiz / Tasks", section: "main" },
  { href: "/admin/mail-sender", icon: Send, label: "Mail Sender", section: "main" },
  { href: "/admin/contacts", icon: Phone, label: "Contacts", section: "main" },
  { href: "/admin/employees", icon: UserCog, label: "Employees", section: "main" },
  { href: "/admin/intern-progress", icon: TrendingUp, label: "Intern Progress", section: "main" },
  { href: "/admin/certificates", icon: Award, label: "Certificates", section: "main" },
  { href: "/admin/users", icon: Users, label: "All Users", section: "settings" },
  { href: "/admin/notifications", icon: Bell, label: "Notifications", section: "settings" },
  { href: "/admin/analytics", icon: BarChart3, label: "Analytics", section: "settings" },
  { href: "/admin/settings", icon: Settings, label: "Settings", section: "settings" },
];

export function AdminSidebar({
  mobileOpen = false,
  setMobileOpen,
}: {
  mobileOpen?: boolean;
  setMobileOpen?: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const mainLinks = adminLinks.filter((l) => l.section === "main");
  const settingsLinks = adminLinks.filter((l) => l.section === "settings");

  const NavContent = () => (
    <>
      {/* Header */}
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-md">
            <span className="text-white font-black text-sm">C</span>
          </div>
          <div>
            <p className="font-black text-slate-900 text-sm tracking-tight">Codenza</p>
            <p className="text-[10px] font-semibold text-slate-400">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Main Section */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
            Management
          </p>
          {mainLinks.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/admin" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all",
                  active
                    ? "bg-blue-50 text-blue-700 shadow-sm border border-blue-100"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <link.icon className={cn("h-4 w-4 shrink-0", active ? "text-blue-600" : "text-slate-400")} />
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Settings Section */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
            System
          </p>
          {settingsLinks.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/admin" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all",
                  active
                    ? "bg-blue-50 text-blue-700 shadow-sm border border-blue-100"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <link.icon className={cn("h-4 w-4 shrink-0", active ? "text-blue-600" : "text-slate-400")} />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 p-3">
        <div className="rounded-xl bg-slate-50 px-3 py-2.5 mb-2">
          <p className="text-[11px] font-bold text-slate-700 truncate">{user?.name || "Admin"}</p>
          <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-red-500 hover:bg-red-50 hover:text-red-600 font-semibold text-xs h-9 rounded-xl"
          onClick={logout}
        >
          <LogOut className="mr-2 h-3.5 w-3.5" />
          Logout
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-slate-100 bg-white lg:flex">
        <NavContent />
      </aside>

      {/* Mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen && setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-white shadow-2xl lg:hidden"
            >
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
