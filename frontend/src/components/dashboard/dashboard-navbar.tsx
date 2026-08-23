"use client";

import Link from "next/link";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";

export function DashboardNavbar({
  isAdmin = false,
  onToggleSidebar,
}: {
  isAdmin?: boolean;
  onToggleSidebar?: () => void;
}) {
  const { user } = useAuthStore();

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-100 bg-white px-4 md:px-6">
      {/* Left */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="h-9 w-9 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle Sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <h2 className="text-sm font-semibold text-slate-700 hidden sm:block">
          {isAdmin ? "Admin Panel" : `Welcome, ${user?.name?.split(" ")[0] || "Student"}`}
        </h2>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <Link href={isAdmin ? "/admin/notifications" : "/dashboard/notifications"}>
          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-blue-600" />
          </Button>
        </Link>

        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
          {user?.name?.charAt(0)?.toUpperCase() || "S"}
        </div>
      </div>
    </header>
  );
}
