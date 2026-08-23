"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { useAuthStore } from "@/store/auth-store";

import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { Footer } from "@/components/landing/footer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    if (user?.role !== "student") {
      router.replace("/login");
      return;
    }
  }, [hydrated, token, user?.role, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!token) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardNavbar isAdmin={false} onToggleSidebar={() => setMobileOpen(!mobileOpen)} />
      <div className="flex flex-1 min-h-0">
        <DashboardSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <main className="flex-1 flex flex-col justify-between overflow-auto min-w-0">
          <div className="p-4 pb-12 md:p-8 flex-1">{children}</div>
          <Footer />
        </main>
      </div>
    </div>
  );
}
