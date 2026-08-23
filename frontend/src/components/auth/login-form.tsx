"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const redirectTo = searchParams.get("redirect");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", {
        ...form,
        role: "student",
      });
      if (data.success) {
        if (data.data.user.role !== "student") {
          toast.error("This account cannot use student login.");
          return;
        }
        setAuth(data.data.user, data.data.token, data.data.refreshToken);
        if (remember) localStorage.setItem("remember_email", form.email);
        toast.success(`Welcome back, ${data.data.user.name}!`);

        const redirect =
          redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
            ? redirectTo
            : "/dashboard";

        router.push(redirect);
      }
    } catch (err: unknown) {
      const res = (err as { response?: { data?: { message?: string; data?: { requiresVerification?: boolean; email?: string } } } })
        ?.response?.data;
      if (res?.data?.requiresVerification && res.data.email) {
        toast.info("Please verify your email first");
        router.push(`/verify-otp?email=${encodeURIComponent(res.data.email)}`);
        return;
      }
      const axiosErr = err as { code?: string };
      if (!res?.message && axiosErr?.code === "ERR_NETWORK") {
        toast.error("Server not reachable. Make sure backend is running.");
      } else {
        toast.error(res?.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="rounded-3xl border border-[#2563eb]/25 bg-[#ffffff] shadow-2xl p-2 text-slate-900">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-2xl font-black text-slate-900">Welcome back</CardTitle>
        <CardDescription className="text-xs text-slate-600 font-bold">
          Sign in to your Codenza student account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-bold text-slate-800">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@email.com"
              className="rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-semibold text-sm focus:border-[#2563eb] h-10"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-bold text-slate-800">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-semibold text-sm focus:border-[#2563eb] h-10 pr-10"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-slate-300 text-[#2563eb] focus:ring-[#2563eb]"
              />
              Remember me
            </label>
            <Link
              href="/forgot-password"
              className="text-[#2563eb] hover:underline font-extrabold"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" variant="accent" size="lg" className="w-full font-black h-11 shadow-md mt-2" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
          </Button>

          <p className="text-center text-xs text-slate-600 pt-2 font-bold">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-[#2563eb] hover:underline font-extrabold">
              Create account
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<div className="h-64 rounded-3xl border border-[#2563eb]/20 bg-white" />}>
      <LoginFormInner />
    </Suspense>
  );
}
