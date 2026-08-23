"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  Filter,
  Loader2,
  Play,
  Plus,
  Search,
  Sparkles,
  User,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/auth-store";
import { INTERNSHIP_DOMAINS, InternshipDomain } from "@/data/internship-domains";
import api from "@/lib/api";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface Lesson {
  title: string;
  videoUrl?: string;
  notes?: string;
  duration: number;
  order: number;
}

interface Course {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: string;
  duration: string;
  level: string;
  category: string;
  lessons: Lesson[];
  enrolledCount: number;
}

interface CourseProgress {
  _id: string;
  course: string;
  completedLessons: number[];
  progress: number;
}

export default function MyCoursesPage() {
  const { user, updateUser } = useAuthStore();
  const router = useRouter();
  const [backendCourses, setBackendCourses] = useState<Course[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, CourseProgress>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedDomain, setSelectedDomain] = useState<InternshipDomain | null>(null);
  const [selectedBackendCourse, setSelectedBackendCourse] = useState<Course | null>(null);
  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [payingCourse, setPayingCourse] = useState<string | null>(null);
  const [coursePaymentStatus, setCoursePaymentStatus] = useState<Record<string, string>>({});

  const enrolledDomainId = user?.internshipDomain || user?.selectedDomain;

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const [coursesRes, paymentsRes] = await Promise.all([
          api.get("/courses"),
          api.get("/users/course-payments").catch(() => ({ data: { success: false, data: [] } })),
        ]);
        if (coursesRes.data.success) setBackendCourses(coursesRes.data.data || []);
        if (paymentsRes.data.success) {
          const statusMap: Record<string, string> = {};
          for (const item of paymentsRes.data.data || []) {
            statusMap[item.courseId] = item.paymentStatus;
          }
          setCoursePaymentStatus(statusMap);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // Load Razorpay script
  const loadRazorpay = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Razorpay"));
      document.body.appendChild(script);
    });

  // Pay for a specific course via Razorpay
  const handleCoursePay = async (courseId: string, courseName: string) => {
    setPayingCourse(courseId);
    try {
      const { data: orderRes } = await api.post("/users/course-payments/create-order", {
        courseId,
      });
      if (!orderRes.success) {
        toast.error(orderRes.message || "Could not create order");
        return;
      }

      const { orderId, amount, keyId, manualMode, paymentId, currency } = orderRes.data;

      if (manualMode || !keyId) {
        // Redirect to manual proof page
        router.push("/dashboard/payments/course-payments");
        toast.info("Pay via UPI and submit proof on the payments page.");
        return;
      }

      await loadRazorpay();

      const options: Record<string, unknown> = {
        key: keyId,
        amount: amount * 100,
        currency: currency || "INR",
        name: "Codenza",
        description: `Course: ${courseName}`,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: { color: "#2563eb" },
        handler: async (response: {
          razorpay_order_id?: string;
          razorpay_payment_id: string;
          razorpay_signature?: string;
        }) => {
          try {
            await api.post("/users/course-payments/confirm", {
              paymentId,
              razorpay_order_id: response.razorpay_order_id || orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature || "",
            });
            toast.success("Payment successful! Admin will verify shortly.");
          } catch {
            toast.error("Payment confirmation failed. Contact support.");
          }
        },
        modal: {
          ondismiss: () => {
            toast.info("Payment cancelled");
          },
        },
      };

      // Add order_id only if it's a real Razorpay order
      if (orderId && !orderId.startsWith("rzp_local_") && !orderId.startsWith("manual_")) {
        options.order_id = orderId;
      }

      const rzp = new window.Razorpay!(options);
      rzp.open();
    } catch {
      toast.error("Payment failed. Try again.");
    } finally {
      setPayingCourse(null);
    }
  };

  // Enroll in a domain (update user profile)
  const handleDomainEnroll = async (domainId: string) => {
    setEnrolling(domainId);
    try {
      const domainData = INTERNSHIP_DOMAINS.find((d) => d.id === domainId);

      // Enroll via backend (creates Course + CourseProgress records)
      const { data } = await api.post("/courses/enroll-domain", {
        domainId,
        title: domainData?.title || domainId,
        description: domainData?.description || "",
        category: domainData?.category || "",
        duration: domainData?.duration || "4-6 weeks",
        mode: domainData?.mode || "Online",
        highlights: domainData?.highlights || [],
      });

      if (data.success) {
        updateUser({ internshipDomain: domainId, selectedDomain: domainId });
        toast.success("Course enrolled successfully!");
      }
    } catch {
      toast.error("Enrollment failed. Try again.");
    } finally {
      setEnrolling(null);
    }
  };

  // Enroll in a backend course
  const handleCourseEnroll = async (courseId: string) => {
    setEnrolling(courseId);
    try {
      const { data } = await api.post(`/courses/${courseId}/enroll`);
      if (data.success) {
        toast.success("Enrolled successfully!");
        setProgressMap((prev) => ({ ...prev, [courseId]: data.data }));
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.info(msg || "Already enrolled");
    } finally {
      setEnrolling(null);
    }
  };

  const categories = ["All", ...new Set(INTERNSHIP_DOMAINS.map((d) => d.category))];

  // My enrolled domain
  const enrolledDomain = INTERNSHIP_DOMAINS.find((d) => d.id === enrolledDomainId);

  // Suggested = all domains except the enrolled one
  const suggestedDomains = INTERNSHIP_DOMAINS.filter((d) => d.id !== enrolledDomainId);

  const filteredSuggested = suggestedDomains.filter((d) => {
    const matchesSearch =
      !search ||
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || d.category === category;
    return matchesSearch && matchesCategory;
  });

  // Course detail view (backend course)
  if (selectedBackendCourse) {
    return (
      <BackendCourseDetail
        course={selectedBackendCourse}
        progress={progressMap[selectedBackendCourse._id]}
        onBack={() => setSelectedBackendCourse(null)}
        onEnroll={() => handleCourseEnroll(selectedBackendCourse._id)}
        enrolling={enrolling === selectedBackendCourse._id}
      />
    );
  }

  // Domain detail view
  if (selectedDomain) {
    return (
      <DomainDetailView
        domain={selectedDomain}
        isEnrolled={selectedDomain.id === enrolledDomainId}
        onBack={() => setSelectedDomain(null)}
        onEnroll={() => handleDomainEnroll(selectedDomain.id)}
        enrolling={enrolling === selectedDomain.id}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* ============ MY ENROLLED COURSES ============ */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">My Enrolled Courses</h2>
        </div>

        {!enrolledDomain && backendCourses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
            <BookOpen className="h-9 w-9 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600">No courses enrolled yet</p>
            <p className="text-xs text-slate-400 mt-1">Browse below and enroll in a course to get started</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Enrolled Domain as Course Card */}
            {enrolledDomain && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-emerald-100 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden group"
              >
                <div className="relative h-32 bg-slate-100 overflow-hidden">
                  {enrolledDomain.image ? (
                    <img
                      src={enrolledDomain.image}
                      alt={enrolledDomain.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-cyan-50">
                      <BookOpen className="h-10 w-10 text-emerald-300" />
                    </div>
                  )}
                  <span className="absolute top-2 right-2 text-[10px] font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-md">
                    Enrolled
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wide">
                    {enrolledDomain.category}
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{enrolledDomain.title}</h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {enrolledDomain.duration}
                    </span>
                    <span className="flex items-center gap-1">{enrolledDomain.mode}</span>
                  </div>
                  <div className="mt-3 flex justify-end gap-2">
                    {coursePaymentStatus[enrolledDomain.id] === "verified" || coursePaymentStatus[enrolledDomain.id] === "free" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Paid ✓
                      </span>
                    ) : coursePaymentStatus[enrolledDomain.id] === "paid" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                        <Clock className="h-3.5 w-3.5" /> Verifying...
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        className="text-xs h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={() => handleCoursePay(enrolledDomain.id, enrolledDomain.title)}
                        disabled={payingCourse === enrolledDomain.id}
                      >
                        {payingCourse === enrolledDomain.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <><CreditCard className="h-3.5 w-3.5 mr-1" /> Pay ₹99</>
                        )}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-8 rounded-lg border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      onClick={() => setSelectedDomain(enrolledDomain)}
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" /> View Details
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Backend enrolled courses */}
            {backendCourses.map((course, i) => (
              <motion.div
                key={course._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (i + 1) * 0.03 }}
                className="rounded-xl border border-emerald-100 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden group"
              >
                <div className="relative h-32 bg-slate-100 overflow-hidden">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-cyan-50">
                      <BookOpen className="h-10 w-10 text-emerald-300" />
                    </div>
                  )}
                  <span className="absolute top-2 right-2 text-[10px] font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-md">
                    Active
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wide">
                    {course.category}
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 mt-1 line-clamp-1">{course.title}</h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" /> {course.instructor}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {course.duration}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                      <span>Progress</span>
                      <span className="font-semibold text-emerald-600">{progressMap[course._id]?.progress || 0}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${progressMap[course._id]?.progress || 0}%` }} />
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end gap-2">
                    {coursePaymentStatus[course._id] === "verified" || coursePaymentStatus[course._id] === "free" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Paid ✓
                      </span>
                    ) : coursePaymentStatus[course._id] === "paid" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                        <Clock className="h-3.5 w-3.5" /> Verifying...
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        className="text-xs h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={() => handleCoursePay(course._id, course.title)}
                        disabled={payingCourse === course._id}
                      >
                        {payingCourse === course._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <><CreditCard className="h-3.5 w-3.5 mr-1" /> Pay ₹99</>
                        )}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-8 rounded-lg border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      onClick={() => setSelectedBackendCourse(course)}
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" /> Continue
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ============ SUGGESTED COURSES ============ */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-bold text-slate-900">Suggested Courses</h2>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
            {filteredSuggested.length}
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 rounded-lg border-slate-200 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredSuggested.length === 0 ? (
          <div className="rounded-xl border border-slate-100 bg-white p-10 text-center shadow-sm">
            <Search className="h-10 w-10 text-slate-200 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-600">No courses match your search</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSuggested.map((domain, i) => (
              <motion.div
                key={domain.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="rounded-xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden group"
              >
                <div className="relative h-32 bg-slate-100 overflow-hidden">
                  {domain.image ? (
                    <img src={domain.image} alt={domain.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
                      <BookOpen className="h-10 w-10 text-blue-300" />
                    </div>
                  )}
                  {domain.badge && (
                    <span className="absolute top-2 right-2 text-[10px] font-bold bg-blue-500 text-white px-2 py-0.5 rounded-md">
                      {domain.badge}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide">
                    {domain.category}
                  </p>
                  <h3 className="text-sm font-bold text-slate-900 mt-1 line-clamp-1">{domain.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{domain.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {domain.duration}
                    </span>
                    <span>{domain.mode}</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-8 rounded-lg border-slate-200 text-slate-600 hover:bg-slate-50"
                      onClick={() => setSelectedDomain(domain)}
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" /> Details
                    </Button>
                    <Button
                      size="sm"
                      className="text-xs h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => handleDomainEnroll(domain.id)}
                      disabled={enrolling === domain.id}
                    >
                      {enrolling === domain.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5 mr-1" /> Enroll
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* =============== DOMAIN DETAIL VIEW =============== */
function DomainDetailView({
  domain,
  isEnrolled,
  onBack,
  onEnroll,
  enrolling,
}: {
  domain: InternshipDomain;
  isEnrolled: boolean;
  onBack: () => void;
  onEnroll: () => void;
  enrolling: boolean;
}) {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4" /> Return to Courses
      </button>

      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-40 h-28 rounded-lg overflow-hidden bg-slate-100 shrink-0">
          {domain.image ? (
            <img src={domain.image} alt={domain.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
              <BookOpen className="h-8 w-8 text-blue-300" />
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-bold text-blue-600 uppercase">{domain.category}</p>
            {domain.badge && (
              <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded">{domain.badge}</span>
            )}
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">{domain.title}</h2>
          <p className="text-sm text-slate-500 mt-1">{domain.description}</p>
          <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {domain.duration}</span>
            <span>{domain.mode}</span>
            <span className="capitalize">{domain.type}</span>
          </div>
        </div>
        <div className="shrink-0 self-start">
          {isEnrolled ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> Enrolled
            </span>
          ) : (
            <Button className="h-9 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg" onClick={onEnroll} disabled={enrolling}>
              {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enroll Now"}
            </Button>
          )}
        </div>
      </div>

      {/* Highlights */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">What You&apos;ll Learn</h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {domain.highlights.map((h) => (
            <div key={h} className="flex items-center gap-2 text-sm text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{h}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =============== BACKEND COURSE DETAIL VIEW =============== */
function BackendCourseDetail({
  course,
  progress,
  onBack,
  onEnroll,
  enrolling,
}: {
  course: Course;
  progress?: CourseProgress;
  onBack: () => void;
  onEnroll: () => void;
  enrolling: boolean;
}) {
  const completedLessons = progress?.completedLessons || [];
  const totalLessons = course.lessons.length;
  const progressPercent = progress?.progress || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4" /> Return to Courses
      </button>

      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-36 h-24 rounded-lg overflow-hidden bg-slate-100 shrink-0">
          {course.thumbnail ? (
            <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50">
              <BookOpen className="h-8 w-8 text-blue-300" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-blue-600 uppercase">{course.category}</p>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5">{course.title}</h2>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{course.description}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.duration}</span>
            <span className="flex items-center gap-1"><User className="h-3 w-3" /> {course.instructor}</span>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-800">Study Progress</h3>
          <span className="text-sm font-bold text-blue-600">{progressPercent}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full rounded-full bg-blue-600" style={{ width: `${progressPercent}%` }} />
        </div>
        <p className="text-xs text-slate-500 mt-2">{completedLessons.length} of {totalLessons} lectures completed</p>
      </div>

      {/* Lessons */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="p-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-800">Course Curriculum</h3>
        </div>
        {totalLessons === 0 ? (
          <div className="p-8 text-center">
            <FileText className="h-8 w-8 text-slate-200 mx-auto mb-2" />
            <p className="text-sm text-slate-500">No lecture contents uploaded yet</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {course.lessons.sort((a, b) => a.order - b.order).map((lesson, idx) => {
              const done = completedLessons.includes(idx);
              return (
                <div key={idx} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/50">
                  <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-green-100" : "bg-slate-100"}`}>
                    {done ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <Play className="h-3.5 w-3.5 text-slate-400 ml-0.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{lesson.title}</p>
                    <p className="text-[11px] text-slate-400">{lesson.duration > 0 ? `${lesson.duration} min` : "—"}{lesson.videoUrl && " · Video"}{lesson.notes && " · Notes"}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
