"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Award,
  IndianRupee,
  Settings,
  Bell,
  FileText,
  Brain,
  BarChart3,
  ListTodo,
  LogOut,
  UserCheck,
  TrendingUp,
  ClipboardCheck,
  MessageSquare,
  Phone,
  Send,
  UserCog,
  Inbox,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";

export const adminLinks = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/users", icon: Users, label: "Users" },
  { href: "/admin/enrollments", icon: UserCheck, label: "Enrollments" },
  { href: "/admin/intern-progress", icon: TrendingUp, label: "Intern Progress" },
  { href: "/admin/task-submissions", icon: ClipboardCheck, label: "Task Submissions" },
  { href: "/admin/internships", icon: Briefcase, label: "Internships" },
  { href: "/admin/certificates", icon: Award, label: "Certificates" },
  { href: "/admin/payments", icon: IndianRupee, label: "Payments" },
  { href: "/admin/student-fees", icon: IndianRupee, label: "Student Fees" },
  { href: "/admin/domain-tasks", icon: ListTodo, label: "Domain Tasks" },
  { href: "/admin/inquiries", icon: MessageSquare, label: "Inquiries & Messages" },
  { href: "/admin/contacts", icon: Phone, label: "Contacts" },
  { href: "/admin/mail-sender", icon: Send, label: "Mail Sender" },
  { href: "/admin/employees", icon: UserCog, label: "Employees" },
  { href: "/admin/sent-mail", icon: Inbox, label: "Sent Mail" },
  { href: "/admin/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/admin/content", icon: FileText, label: "Content" },
  { href: "/admin/notifications", icon: Bell, label: "Notifications" },
  { href: "/admin/ai-settings", icon: Brain, label: "AI Settings" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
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

  const NavContent = () => (
    <>
      <div className="border-b border-[#2563eb]/15 p-4 bg-slate-50/50">
        <p className="font-black text-[#2563eb] text-sm tracking-tight">Codenza Admin Portal</p>
        <p className="truncate text-xs font-semibold text-slate-500 mt-0.5">{user?.email || "admin@codenza.com"}</p>
      </div>
      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {adminLinks.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/admin" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen && setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-all",
                active
                  ? "bg-[#2563eb]/10 text-[#2563eb] border border-[#2563eb]/25 shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <link.icon className={cn("h-4 w-4 shrink-0", active ? "text-[#2563eb]" : "text-slate-500")} />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[#2563eb]/15 p-3 bg-slate-50/50">
        <Button variant="ghost" className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 font-bold text-xs" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#2563eb]/15 bg-white lg:flex shadow-xs">
        <NavContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileOpen && setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#2563eb]/20 bg-white text-slate-800 shadow-2xl lg:hidden"
            >
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
