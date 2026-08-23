"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { Footer } from "@/components/landing/footer";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (!hydrated || isLoginPage) return;

    if (!token) {
      router.replace(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user && user.role !== "admin") {
      router.replace("/admin/login");
    }
  }, [hydrated, token, user, router, pathname, isLoginPage]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!isLoginPage && (!token || (user && user.role !== "admin"))) {
    return null;
  }

  if (isLoginPage) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNavbar isAdmin={true} onToggleSidebar={() => setMobileOpen(!mobileOpen)} />
      <div className="flex flex-1 min-h-0">
        <AdminSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <div className="flex-1 flex flex-col justify-between overflow-auto min-w-0">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </div>
    </div>
  );
}
