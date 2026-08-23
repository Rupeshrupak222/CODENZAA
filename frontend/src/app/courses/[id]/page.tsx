"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  GraduationCap,
  Laptop,
  Layers,
  PlayCircle,
  Shield,
  Star,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import { COURSE_MODULES } from "@/data/course-modules";
import { useAuthStore } from "@/store/auth-store";

export default function CourseDetailPage() {
  const params = useParams();
  const { user, token } = useAuthStore();
  const [expandedModule, setExpandedModule] = useState<number | null>(0);

  const courseId = params.id as string;
  const domain = INTERNSHIP_DOMAINS.find((d) => d.id === courseId);

  if (!domain) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center pt-32">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-900">Course Not Found</h1>
            <p className="text-slate-500 mt-2">The course you are looking for does not exist.</p>
            <Link href="/courses">
              <Button className="mt-4">Back to Courses</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const modules = COURSE_MODULES[courseId] || generateDefaultModules(domain);

  const handleDownloadModules = () => {
    let content = `${domain.title} - Course Modules\n`;
    content += `${"=".repeat(50)}\n\n`;
    content += `Duration: ${domain.duration}\n`;
    content += `Mode: ${domain.mode}\n`;
    content += `Category: ${domain.category}\n\n`;
    content += `${"=".repeat(50)}\n\n`;

    modules.forEach((mod, i) => {
      content += `Module ${i + 1}: ${mod.title}\n`;
      content += `${"-".repeat(40)}\n`;
      mod.topics.forEach((topic) => {
        content += `  • ${topic}\n`;
      });
      content += `\n`;
    });

    content += `\n${"=".repeat(50)}\n`;
    content += `© Codenza - AI • Software • Solutions\n`;
    content += `Website: www.plusalphaintern.com\n`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${domain.title.replace(/\s+/g, "_")}_Syllabus.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isEnrolled = user?.internshipDomain === courseId || user?.selectedDomain === courseId;

  return (
    <div className="min-h-screen pai-page-bg text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 px-4">
        <div className="mx-auto max-w-6xl">
          {/* Back button */}
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Courses
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* LEFT: Course Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Hero Card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
              >
                <div className="flex items-center gap-3 flex-wrap mb-4">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#ff7700] bg-[#ff9900]/10 border border-[#ff9900]/20 px-2.5 py-1 rounded-md">
                    {domain.category}
                  </span>
                  {domain.badge && (
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                      {domain.badge}
                    </span>
                  )}
                  <span className="text-xs font-bold text-slate-500 ml-auto flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {domain.duration}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  {domain.title}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
                  {domain.description}
                </p>

                {/* Quick stats */}
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <QuickStat icon={<Calendar className="h-4 w-4" />} label="Duration" value={domain.duration} />
                  <QuickStat icon={<Laptop className="h-4 w-4" />} label="Mode" value={domain.mode} />
                  <QuickStat icon={<Layers className="h-4 w-4" />} label="Modules" value={`${modules.length}`} />
                  <QuickStat icon={<Users className="h-4 w-4" />} label="Students" value="500+" />
                </div>
              </motion.div>

              {/* What You'll Learn */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
              >
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
                  <Star className="h-5 w-5 text-[#ff9900]" /> What You&apos;ll Learn
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {domain.highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span className="text-sm font-semibold text-slate-700">{h}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Course Modules */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-600" /> Course Modules
                  </h2>
                  <span className="text-xs font-bold text-slate-400">{modules.length} Modules</span>
                </div>

                <div className="space-y-3">
                  {modules.map((mod, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-100 overflow-hidden transition-all"
                    >
                      <button
                        onClick={() => setExpandedModule(expandedModule === idx ? null : idx)}
                        className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-slate-50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-700">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{mod.title}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{mod.topics.length} topics</p>
                          </div>
                        </div>
                        {expandedModule === idx ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </button>

                      {expandedModule === idx && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          className="px-4 pb-4 border-t border-slate-50"
                        >
                          <ul className="mt-3 space-y-2">
                            {mod.topics.map((topic, tIdx) => (
                              <li key={tIdx} className="flex items-center gap-2.5 text-sm text-slate-600">
                                <PlayCircle className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                <span>{topic}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* RIGHT: Sticky Enrollment Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 space-y-4">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md"
                >
                  {/* Course Thumbnail */}
                  {domain.image && (
                    <div className="rounded-xl overflow-hidden mb-5 aspect-video">
                      <img
                        src={domain.image}
                        alt={domain.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Registration</p>
                        <p className="text-lg font-black text-emerald-600">Free Access</p>
                      </div>
                      <div className="h-10 w-10 rounded-full bg-emerald-50 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-emerald-600" />
                      </div>
                    </div>

                    {isEnrolled ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                          <CheckCircle2 className="h-4 w-4" />
                          Already Enrolled
                        </div>
                        <Link href="/dashboard">
                          <Button className="w-full h-11 font-bold rounded-xl">
                            Go to Dashboard <ArrowRight className="h-4 w-4 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <Link href={`/courses/${courseId}/enroll`}>
                        <Button
                          className="w-full h-12 text-sm font-black rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 shadow-lg"
                        >
                          Enroll Now <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      </Link>
                    )}

                    <Button
                      variant="outline"
                      onClick={handleDownloadModules}
                      className="w-full h-11 text-sm font-bold rounded-xl border-slate-200"
                    >
                      <Download className="h-4 w-4 mr-2" /> Download Syllabus
                    </Button>
                  </div>

                  {/* Course includes */}
                  <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">This course includes</p>
                    <ul className="space-y-2.5">
                      <IncludesItem icon={<PlayCircle className="h-4 w-4" />} text={`${modules.length} Detailed Modules`} />
                      <IncludesItem icon={<GraduationCap className="h-4 w-4" />} text="Certificate on Completion" />
                      <IncludesItem icon={<Laptop className="h-4 w-4" />} text={`${domain.mode} Learning`} />
                      <IncludesItem icon={<Clock className="h-4 w-4" />} text={`Duration: ${domain.duration}`} />
                      <IncludesItem icon={<Users className="h-4 w-4" />} text="Mentor Support" />
                      <IncludesItem icon={<Shield className="h-4 w-4" />} text="Placement Assistance" />
                    </ul>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

/* ===================== HELPER COMPONENTS ===================== */

function QuickStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-100">
      <div className="text-blue-600">{icon}</div>
      <div>
        <p className="text-[10px] text-slate-400 font-bold uppercase">{label}</p>
        <p className="text-xs font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

function IncludesItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <li className="flex items-center gap-2.5 text-sm text-slate-600">
      <span className="text-blue-500">{icon}</span>
      <span className="font-medium">{text}</span>
    </li>
  );
}

/* ===================== DEFAULT MODULE GENERATOR ===================== */

function generateDefaultModules(domain: (typeof INTERNSHIP_DOMAINS)[0]) {
  const baseModules = [
    { title: "Introduction & Setup", topics: ["Course Overview & Learning Path", "Environment Setup & Tools", "Getting Started with Basics", "Resources & References"] },
    { title: "Core Fundamentals", topics: ["Understanding Key Concepts", "Hands-on Practice Exercises", "Building Foundation Skills", "Mini Project 1"] },
  ];

  domain.highlights.forEach((h, i) => {
    baseModules.push({
      title: h,
      topics: [
        `Deep Dive into ${h}`,
        "Practical Implementation",
        "Real-World Examples & Use Cases",
        `Hands-on Project ${i + 2}`,
      ],
    });
  });

  baseModules.push(
    { title: "Advanced Topics & Best Practices", topics: ["Industry Best Practices", "Performance Optimization", "Code Review & Standards", "Advanced Patterns"] },
    { title: "Capstone Project & Certification", topics: ["Final Project Planning", "Project Implementation", "Project Presentation", "Certification & Next Steps"] },
  );

  return baseModules;
}
