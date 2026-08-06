"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Loader2, ChevronRight, ChevronLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";

const STEPS = ["Basic Info", "Education"];

function SignupWizardInner() {
  const router = useRouter();
  const params = useSearchParams();
  const domainId = params.get("domain") || "";
  const setAuth = useAuthStore((s) => s.setAuth);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    college: "",
    university: "",
    degree: "",
    branch: "",
    year: "",
    passingYear: "",
    internshipDomain: domainId,
    role: "student",
  });

  const selectedDomain = INTERNSHIP_DOMAINS.find((d) => d.id === form.internshipDomain);

  const validateStep = (): boolean => {
    if (step === 0) {
      if (!form.name || !form.email || !form.password || !form.phone) {
        toast.error("Please fill all required fields");
        return false;
      }
      if (form.password.length < 8) {
        toast.error("Password must be at least 8 characters");
        return false;
      }
      if (form.password !== form.confirmPassword) {
        toast.error("Passwords do not match");
        return false;
      }
    }
    if (step === 1) {
      if (!form.college || !form.degree || !form.branch || !form.year) {
        toast.error("Please complete education details");
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;

    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        college: form.college,
        university: form.university,
        degree: form.degree,
        branch: form.branch,
        year: form.year,
        passingYear: form.passingYear ? parseInt(form.passingYear) : undefined,
        internshipDomain: form.internshipDomain || undefined,
        role: "student",
      });

      if (data.success) {
        if (data.data.requiresVerification) {
          toast.success("Account created! Check your email for OTP verification.");
          router.push(`/verify-otp?email=${encodeURIComponent(data.data.email)}`);
        } else {
          setAuth(data.data.user, data.data.token, data.data.refreshToken);
          toast.success("Welcome to Plus Alpha Intern! 🚀");
          router.push("/dashboard");
        }
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Registration failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="rounded-3xl border border-[#ff9900]/30 bg-[#ffffff] dark:bg-[#161927] shadow-xl p-2 text-slate-800 dark:text-white">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-2xl font-extrabold text-slate-900 dark:text-white">Create your account</CardTitle>
        <CardDescription className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {selectedDomain
            ? `Enrolling in: ${selectedDomain.title}`
            : "Start your internship journey in 2 easy steps"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Progress */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  i <= step
                    ? "bg-[#ff9900] text-white shadow-md"
                    : "bg-slate-100 dark:bg-white/10 text-slate-400"
                }`}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span className={`hidden sm:inline text-xs font-bold ${i <= step ? "text-[#ff7700]" : "text-slate-400"}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && <div className="h-0.5 w-6 bg-slate-200 dark:bg-white/10" />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs font-bold text-slate-700 dark:text-slate-300">Full Name *</Label>
                  <Input
                    id="name"
                    placeholder="Rahul Kumar"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-bold text-slate-700 dark:text-slate-300">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@email.com"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs font-bold text-slate-700 dark:text-slate-300">Phone Number *</Label>
                  <Input
                    id="phone"
                    placeholder="10-digit mobile"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="pass" className="text-xs font-bold text-slate-700 dark:text-slate-300">Password *</Label>
                    <div className="relative">
                      <Input
                        id="pass"
                        type={showPassword ? "text" : "password"}
                        placeholder="Min 8 chars"
                        className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10 pr-10"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cpass" className="text-xs font-bold text-slate-700 dark:text-slate-300">Confirm *</Label>
                    <Input
                      id="cpass"
                      type="password"
                      placeholder="Repeat pass"
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="accent"
                  size="lg"
                  className="w-full font-extrabold h-11 shadow-md mt-2"
                  onClick={nextStep}
                >
                  Continue to Education <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="college" className="text-xs font-bold text-slate-700 dark:text-slate-300">College / Institute *</Label>
                  <Input
                    id="college"
                    placeholder="Full College Name"
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                    value={form.college}
                    onChange={(e) => setForm({ ...form, college: e.target.value })}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="degree" className="text-xs font-bold text-slate-700 dark:text-slate-300">Degree *</Label>
                    <Input
                      id="degree"
                      placeholder="B.Tech, BCA, MCA..."
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                      value={form.degree}
                      onChange={(e) => setForm({ ...form, degree: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="branch" className="text-xs font-bold text-slate-700 dark:text-slate-300">Branch *</Label>
                    <Input
                      id="branch"
                      placeholder="CSE, IT, ECE..."
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                      value={form.branch}
                      onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="year" className="text-xs font-bold text-slate-700 dark:text-slate-300">Current Year *</Label>
                    <Input
                      id="year"
                      placeholder="1st, 2nd, 3rd, 4th..."
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:border-[#ff9900] h-10"
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="domain" className="text-xs font-bold text-slate-700 dark:text-slate-300">Internship Track</Label>
                    <select
                      id="domain"
                      value={form.internshipDomain}
                      onChange={(e) => setForm({ ...form, internshipDomain: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#14162a] px-3 py-2 text-sm text-slate-800 dark:text-white focus:border-[#ff9900] focus:outline-none transition h-10"
                    >
                      <option value="">Select a track</option>
                      {INTERNSHIP_DOMAINS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 font-bold h-11"
                    onClick={() => setStep(0)}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" /> Back
                  </Button>
                  <Button
                    type="submit"
                    variant="accent"
                    className="flex-1 font-extrabold h-11 shadow-md"
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Complete Register"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-4 font-medium">
          Already have an account?{" "}
          <Link href="/login" className="text-[#ff7700] hover:underline font-bold">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export function SignupWizard() {
  return (
    <Suspense fallback={<div className="h-64 rounded-3xl border border-[#ff9900]/20 bg-white" />}>
      <SignupWizardInner />
    </Suspense>
  );
}
