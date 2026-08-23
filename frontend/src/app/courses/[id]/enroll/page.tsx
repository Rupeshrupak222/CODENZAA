"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Lock,
  Shield,
  Star,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

interface FeeSettings {
  totalFee: number;
  registrationFee: number;
  taskFee: number;
  currency: string;
  razorpayEnabled: boolean;
  razorpayKeyId: string | null;
  companyName: string;
  payAtTaskOnly: boolean;
}

export default function EnrollCheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const { user, token, updateUser } = useAuthStore();
  const courseId = params.id as string;
  const domain = INTERNSHIP_DOMAINS.find((d) => d.id === courseId);

  const [feeSettings, setFeeSettings] = useState<FeeSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [countdown, setCountdown] = useState(3600); // 1 hour countdown for urgency

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    state: "",
    city: "",
    college: "",
    referralCode: "",
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!token || !user) {
      router.push(`/login?redirect=/courses/${courseId}/enroll`);
    }
  }, [token, user, router, courseId]);

  // Pre-fill user data
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
        college: user.college || "",
      }));
    }
  }, [user]);

  // Fetch fee settings
  useEffect(() => {
    const fetchFees = async () => {
      try {
        const { data } = await api.get("/payments/settings");
        if (data.success) setFeeSettings(data.data);
      } catch {
        // fallback
      } finally {
        setLoading(false);
      }
    };
    fetchFees();
  }, []);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      toast.error("Please agree to the Terms of Use and Privacy Policy");
      return;
    }
    if (!form.name || !form.phone || !form.email) {
      toast.error("Please fill all required fields");
      return;
    }

    setSubmitting(true);

    try {
      // Update profile with latest info
      await api.patch("/users/profile", {
        name: form.name,
        phone: form.phone,
        college: form.college,
      });

      // Enroll in course (creates CourseProgress + Course in DB)
      const enrollRes = await api.post("/courses/enroll-domain", {
        domainId: courseId,
        title: domain?.title,
        description: domain?.description,
        category: domain?.category,
        duration: domain?.duration,
        mode: domain?.mode,
        highlights: domain?.highlights,
      });

      if (enrollRes.data.success) {
        // Also set primary domain if first enrollment
        if (!user?.internshipDomain) {
          await api.patch("/users/profile", {
            internshipDomain: courseId,
            selectedDomain: courseId,
          });
          updateUser({ internshipDomain: courseId, selectedDomain: courseId });
        }
      }

      // If fees are 0 or payAtTaskOnly → direct enroll
      if (!feeSettings || feeSettings.totalFee === 0 || feeSettings.payAtTaskOnly) {
        updateUser({ internshipDomain: user?.internshipDomain || courseId, selectedDomain: user?.selectedDomain || courseId });
        toast.success("Enrolled successfully!");
        router.push("/dashboard");
        return;
      }

      // Create payment order
      const { data } = await api.post("/payments/create-order", {
        phase: "registration",
      });

      if (!data.success) {
        // If registration is free, enroll directly
        if (data.message?.includes("free")) {
          updateUser({ internshipDomain: courseId, selectedDomain: courseId });
          toast.success("Enrolled successfully!");
          router.push("/dashboard");
          return;
        }
        toast.error(data.message || "Payment failed");
        setSubmitting(false);
        return;
      }

      const orderData = data.data;

      // If Razorpay is enabled, open Razorpay checkout
      if (!orderData.manualMode && feeSettings.razorpayEnabled && feeSettings.razorpayKeyId) {
        openRazorpay(orderData);
      } else {
        // Manual mode - direct enroll for now
        updateUser({ internshipDomain: user?.internshipDomain || courseId, selectedDomain: user?.selectedDomain || courseId });
        toast.success("Enrolled successfully! Payment can be completed later.");
        router.push("/dashboard");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openRazorpay = (orderData: {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    paymentId: string;
  }) => {
    const options = {
      key: orderData.keyId,
      amount: orderData.amount * 100,
      currency: orderData.currency,
      name: feeSettings?.companyName || "Codenza",
      description: `Enrollment: ${domain?.title}`,
      order_id: orderData.orderId,
      prefill: {
        name: form.name,
        email: form.email,
        contact: form.phone,
      },
      theme: { color: "#2563eb" },
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        try {
          await api.post("/payments/confirm", {
            ...response,
            paymentId: orderData.paymentId,
          });
          updateUser({ internshipDomain: user?.internshipDomain || courseId, selectedDomain: user?.selectedDomain || courseId });
          toast.success("Payment successful! Welcome aboard!");
          router.push("/dashboard");
        } catch {
          toast.error("Payment confirmation failed. Contact support.");
        }
      },
    };

    // Load Razorpay script dynamically
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    };
    document.body.appendChild(script);
  };

  if (!domain) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Course not found</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const programFee = feeSettings?.totalFee || 0;
  const isFree = programFee === 0 || feeSettings?.payAtTaskOnly;

  // Calculate program dates
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 30);
  const formatDate = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 to-white">
      {/* Top Bar */}
      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href={`/courses/${courseId}`}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Programs
          </Link>
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-600">
            <Lock className="h-4 w-4" /> Secure Checkout
          </div>
        </div>
      </div>

      {/* Logged in banner */}
      <div className="max-w-6xl mx-auto px-4 mt-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3">
          <div className="h-9 w-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-400">Logged in as</p>
            <p className="text-sm font-bold text-slate-800">
              {user?.name} <span className="text-slate-400 font-normal">({user?.email})</span>
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Verified
          </span>
        </div>
      </div>

      {/* Urgency Banner */}
      <div className="max-w-6xl mx-auto px-4 mt-3">
        <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-2.5 text-white text-xs font-bold">
          <div className="flex items-center gap-4">
            <span>Only 12 Seats Left</span>
            <span className="hidden sm:inline">|</span>
            <span className="hidden sm:inline flex items-center gap-1"><Users className="h-3.5 w-3.5" /> 20,000+ Students Joined</span>
            <span className="hidden sm:inline">|</span>
            <span className="hidden sm:inline flex items-center gap-1"><Star className="h-3.5 w-3.5" /> 4.9 Rating</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/80">Offer ends in:</span>
            <span className="bg-red-600 px-2 py-0.5 rounded text-[11px] font-mono">
              {formatTime(countdown)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 mt-6 pb-16">
        <div className="grid lg:grid-cols-5 gap-6">
          {/* LEFT: Form (3 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3"
          >
            <form onSubmit={handleSubmit}>
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                {/* Form Header */}
                <div className="bg-gradient-to-r from-orange-500 to-orange-400 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center text-white text-sm font-bold">
                      1
                    </div>
                    <h2 className="text-white font-bold text-lg">Basic Details</h2>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Name & Phone */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-600">
                        Full Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your full name"
                        className="h-11"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-600">
                        Phone Number <span className="text-red-500">*</span>
                      </Label>
                      <div className="flex gap-2">
                        <div className="flex items-center px-3 rounded-md border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                          +91
                        </div>
                        <Input
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="Your phone number"
                          className="h-11 flex-1"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600">
                      Email ID <span className="text-red-500">*</span>
                      <span className="ml-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Saved</span>
                    </Label>
                    <Input
                      value={form.email}
                      disabled
                      className="h-11 bg-slate-50"
                    />
                    <p className="text-[11px] text-blue-500 font-medium">Using your registered email</p>
                  </div>

                  {/* State & City */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-600">
                        State <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        value={form.state}
                        onChange={(e) => setForm({ ...form, state: e.target.value })}
                        placeholder="Your state"
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-600">City</Label>
                      <Input
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        placeholder="Your city"
                        className="h-11"
                      />
                    </div>
                  </div>

                  {/* College */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600">
                      College / Institution <span className="text-slate-400">(Optional)</span>
                    </Label>
                    <Input
                      value={form.college}
                      onChange={(e) => setForm({ ...form, college: e.target.value })}
                      placeholder="e.g. IIT Delhi, VIT Vellore"
                      className="h-11"
                    />
                  </div>

                  {/* Referral Code */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600">
                      Referral Code <span className="text-slate-400">(Optional)</span>
                    </Label>
                    <Input
                      value={form.referralCode}
                      onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
                      placeholder="e.g. REF123"
                      className="h-11"
                    />
                  </div>

                  {/* Terms */}
                  <div className="flex items-start gap-2.5 pt-2">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <p className="text-xs text-slate-600">
                      I agree to the{" "}
                      <span className="text-blue-600 font-semibold cursor-pointer">Terms of Use</span>{" "}
                      and{" "}
                      <span className="text-blue-600 font-semibold cursor-pointer">Privacy Policy</span>{" "}
                      of CODENZA. <span className="text-red-500">*</span>
                    </p>
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={submitting || !agreed}
                    className="h-12 w-full sm:w-auto px-8 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold text-sm rounded-xl shadow-lg"
                  >
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                      </span>
                    ) : isFree ? (
                      <>Enroll Now <ArrowRight className="h-4 w-4 ml-1" /></>
                    ) : (
                      <>Proceed to Payment <ArrowRight className="h-4 w-4 ml-1" /></>
                    )}
                  </Button>
                </div>
              </div>
            </form>

            {/* Bottom links */}
            <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
              <Link href={`/courses/${courseId}`} className="hover:text-blue-600 transition">
                ← Go back to program
              </Link>
              <span>|</span>
              <span className="hover:text-blue-600 cursor-pointer transition">Contact Support</span>
            </div>
          </motion.div>

          {/* RIGHT: Order Summary (2 cols) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="text-orange-500">📋</span> Order Summary
              </h3>

              {/* Plan badge */}
              <span className="inline-block text-xs font-bold text-orange-600 bg-orange-50 border border-orange-200 px-3 py-1 rounded-full">
                Starter Plan
              </span>

              {/* Course info card */}
              <div className="rounded-xl border border-slate-100 p-4 space-y-2">
                <h4 className="text-base font-bold text-slate-900">{domain.title}</h4>
                <p className="text-xs text-slate-500">Industry training program</p>

                <div className="pt-2 space-y-1 text-xs text-slate-600">
                  <p className="font-semibold">
                    {formatDate(startDate)} – {formatDate(endDate)}
                  </p>
                  <p>Valid till {formatDate(endDate)} <span className="ml-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">30 Days</span></p>
                  <p className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> Duration: {domain.duration}
                  </p>
                </div>
              </div>

              {/* What's included */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">What&apos;s Included</p>
                <ul className="space-y-2">
                  {[
                    "Industry Training & Mentorship",
                    "Course Completion Certificate",
                    "Project Certificate",
                    "Access to Recorded Sessions",
                    "University Approved Certification",
                    "Industry Expert Sessions",
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-xs text-slate-700">
                      <div className={`h-2 w-2 rounded-full ${i >= 4 ? "bg-yellow-400" : "bg-emerald-400"}`} />
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Program Fees */}
              <div className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-700">Program Fees</span>
                  <div className="text-right">
                    {isFree ? (
                      <span className="text-lg font-black text-emerald-600">FREE</span>
                    ) : (
                      <span className="text-lg font-black text-slate-900">₹{programFee.toLocaleString("en-IN")}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Trust badges */}
              <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2">
                <Shield className="h-4 w-4 text-emerald-500" />
                <span className="font-medium">100% Secure Payment • Instant Access</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
