"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Bell, Mail, Sparkles, User as UserIcon, LogOut, Shield, ChevronLeft, Menu } from "lucide-react";
import { LogoMark } from "@/components/brand/logo-mark";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { SITE_CONFIG } from "@/data/site-content";

export function DashboardNavbar({
  isAdmin = false,
  onToggleSidebar,
}: {
  isAdmin?: boolean;
  onToggleSidebar?: () => void;
}) {
  const { user, logout } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "CZ";

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#2563eb]/15 bg-white/95 px-4 md:px-6 backdrop-blur-md shadow-2xs text-slate-800 transition-colors">
      {/* Left: Brand logo & collapse toggle */}
      <div className="flex items-center gap-2 sm:gap-3">
        {onToggleSidebar && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="h-9 w-9 rounded-xl border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-[#2563eb]"
            aria-label="Toggle Sidebar"
          >
            <Menu className="h-5 w-5 lg:hidden" />
            <ChevronLeft className="hidden h-4 w-4 lg:block" />
          </Button>
        )}

        <Link href={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-2.5 group">
          <LogoMark size={32} />
          <div className="hidden sm:block">
            <p className="text-xs font-black leading-none text-slate-900 tracking-tight group-hover:text-[#2563eb] transition">
              {SITE_CONFIG.name}
            </p>
            <p className="text-[10px] font-bold text-slate-500 mt-0.5 uppercase tracking-wider">
              {isAdmin ? "Admin Console" : "Student Hub"}
            </p>
          </div>
        </Link>
      </div>

      {/* Middle: Universal Dashboard Search Bar */}
      <div className="flex flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder={isAdmin ? "Search students, payments, tasks, AI logs..." : "Search tasks, certificates, AI tools..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-full border-slate-200 bg-slate-50 pl-9 pr-4 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:border-[#2563eb] focus:bg-white focus:ring-1 focus:ring-[#2563eb]"
          />
        </div>
      </div>

      {/* Right: Actions, Notifications & Profile Avatar */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Link href={isAdmin ? "/admin/notifications" : "/dashboard/notifications"}>
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 rounded-xl border border-slate-200/80 text-slate-600 hover:bg-blue-50 hover:text-[#2563eb]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#2563eb]" />
          </Button>
        </Link>

        {!isAdmin && (
          <Link href="/dashboard/ai" className="hidden sm:block">
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 rounded-xl border-blue-200 bg-blue-50/60 text-[#2563eb] hover:bg-blue-100 font-bold text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#00c6ff]" />
              AI Tools
            </Button>
          </Link>
        )}

        {/* User Profile Dropdown Avatar */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 rounded-full border-2 border-[#2563eb]/30 bg-[#2563eb] p-0.5 text-white hover:border-[#2563eb] transition shadow-xs"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563eb] font-black text-xs text-white">
              {userInitials}
            </div>
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 z-50 w-56 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl space-y-2">
                <div className="border-b border-slate-100 pb-2 px-2">
                  <p className="truncate text-xs font-black text-slate-900">{user?.name || "User Account"}</p>
                  <p className="truncate text-[11px] font-semibold text-slate-500">{user?.email}</p>
                  <span className="mt-1.5 inline-block rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-black text-[#2563eb] uppercase">
                    {user?.role || "Student"}
                  </span>
                </div>

                <div className="space-y-1">
                  <Link
                    href={isAdmin ? "/admin/settings" : "/dashboard/profile"}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#2563eb] transition"
                  >
                    <UserIcon className="h-4 w-4 text-slate-400" />
                    Account Settings
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#2563eb] transition"
                    >
                      <Shield className="h-4 w-4 text-slate-400" />
                      Admin Control Panel
                    </Link>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-2">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
