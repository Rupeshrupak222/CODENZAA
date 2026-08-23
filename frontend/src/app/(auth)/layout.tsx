"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { AuthLayout } from "@/components/auth/auth-layout";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    // If already logged in, redirect to appropriate dashboard
    if (token && user) {
      if (user.role === "admin") {
        router.replace("/admin/dashboard");
      } else if (user.role === "company") {
        router.replace("/company/dashboard");
      } else {
        router.replace("/dashboard");
      }
    }
  }, [hydrated, token, user, router]);

  // Show nothing while checking auth state
  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // If logged in, show nothing (will redirect)
  if (token && user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return <AuthLayout>{children}</AuthLayout>;
}
