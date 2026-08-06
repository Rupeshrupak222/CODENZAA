"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles, Award, BookOpen, GraduationCap, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO_HIGHLIGHTS, HERO_STATS, SITE_CONFIG, ONLINE_DEGREES } from "@/data/site-content";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";

const dynamicWords = [
  "Web Development",
  "Data Science",
  "Data Analytics",
  "Digital Marketing",
  "Programming Languages",
  "DSA Algorithms",
  "Online Degree Programs",
];

export function Hero() {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Inquiry Form State
  const [formTab, setFormTab] = useState<"courses" | "degrees">("courses");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    selectedOption: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const currentFullWord = dynamicWords[wordIndex];

    const timer = setTimeout(
      () => {
        if (!isDeleting) {
          setText(currentFullWord.substring(0, text.length + 1));
          if (text === currentFullWord) {
            setTimeout(() => setIsDeleting(true), 1500);
          }
        } else {
          setText(currentFullWord.substring(0, text.length - 1));
          if (text === "") {
            setIsDeleting(false);
            setWordIndex((prev) => (prev + 1) % dynamicWords.length);
          }
        }
      },
      isDeleting ? 40 : 80
    );

    return () => clearTimeout(timer);
  }, [text, isDeleting, wordIndex]);

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      alert("Please fill all required fields.");
      return;
    }
    setSubmitted(true);
    setTimeout(() => {
      alert("✅ Inquiry submitted successfully! Our career counselor will contact you within 24 hours.");
      setSubmitted(false);
      setFormData({ name: "", email: "", phone: "", selectedOption: "", message: "" });
    }, 500);
  };

  return (
    <section className="relative px-4 pb-16 pt-32 md:pt-36 bg-[#ffffff] pai-page-bg text-slate-800 overflow-hidden min-h-[90vh] flex items-center">
      {/* Background Animated Gradient Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-[#ff9900]/20 via-[#ff7700]/10 to-transparent blur-3xl rounded-full opacity-60" />

      <div className="relative mx-auto max-w-7xl w-full">
        {/* Top Placement & Trust Badge */}
        <div className="mb-6 flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-3 rounded-full border border-[#ff9900]/40 bg-[#ff9900]/10 px-4 py-2 text-xs md:text-sm font-bold text-[#ff7700] backdrop-blur-md shadow-sm"
          >
            <Award className="h-4 w-4 text-[#ff9900]" />
            <span>100% Guaranteed Placement Assistance</span>
            <span className="hidden sm:inline text-slate-400">|</span>
            <span className="hidden sm:inline text-slate-700">UGC & NAAC A+ Approved Degrees</span>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* LEFT SIDE: Heading, Typing Text, Stats */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#ff9900]/30 bg-[#ff9900]/10 px-3.5 py-1 text-xs font-bold text-[#ff7700] mb-4 shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ff9900]" />
              <span>Plus Alpha Intern — Skill & Career Operating System</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-[1.15] tracking-tight text-slate-900"
            >
              Bridging Skills with <br />
              <span className="bg-gradient-to-r from-[#ff9900] via-[#ff7700] to-[#e65c00] bg-clip-text text-transparent">
                Career Opportunities
              </span>
            </motion.h1>

            {/* Dynamic Typing Header */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-4 flex items-center justify-center lg:justify-start gap-2 text-xl sm:text-2xl md:text-3xl font-black text-slate-800"
            >
              <span>Learn</span>
              <span className="text-[#ff7700] underline decoration-[#ff9900] min-w-[200px] text-left">
                {text}
                <span className="animate-pulse">|</span>
              </span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600 max-w-2xl mx-auto lg:mx-0 font-medium"
            >
              {SITE_CONFIG.heroSubtitle}
            </motion.p>

            {/* Highlights list */}
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-6 grid gap-2 sm:grid-cols-2 text-xs sm:text-sm text-slate-700 max-w-xl mx-auto lg:mx-0 font-bold"
            >
              {HERO_HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#ff7700] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </motion.ul>

            {/* Stat Counters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto lg:mx-0"
            >
              {HERO_STATS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-[#ff9900]/30 bg-[#ffffff] p-3 text-center shadow-md hover:border-[#ff9900] transition"
                >
                  <p className="text-xl sm:text-2xl font-black text-[#ff7700]">{s.value}</p>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 font-bold">{s.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT SIDE: Tabbed Admission & Demo Inquiry Form */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
              className="rounded-3xl border border-[#ff9900]/30 bg-[#ffffff] p-5 sm:p-6 shadow-2xl relative text-slate-800"
            >
              {/* Form Gradient Accent Bar */}
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#ff9900] via-[#ff7700] to-[#e65c00] rounded-t-3xl" />

              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Book Free Consultation</h3>
                  <p className="text-xs text-slate-500 font-semibold">Get guidance from career experts</p>
                </div>
                <div className="p-2 rounded-xl bg-[#ff9900]/10 border border-[#ff9900]/20 text-[#ff7700]">
                  <Send className="h-5 w-5" />
                </div>
              </div>

              {/* Form Category Tabs */}
              <div className="flex gap-2 mb-4 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setFormTab("courses")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${
                    formTab === "courses"
                      ? "bg-[#ff9900] text-white shadow-md"
                      : "text-slate-600 hover:text-[#ff7700]"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Tech Courses
                </button>
                <button
                  type="button"
                  onClick={() => setFormTab("degrees")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-black transition flex items-center justify-center gap-1.5 ${
                    formTab === "degrees"
                      ? "bg-[#ff9900] text-white shadow-md"
                      : "text-slate-600 hover:text-[#ff7700]"
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Online Degrees
                </button>
              </div>

              <form onSubmit={handleSubmitInquiry} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name <span className="text-[#e65c00]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Kumar"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-[#ff9900] focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address <span className="text-[#e65c00]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. rupeshrupak609@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-[#ff9900] focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number <span className="text-[#e65c00]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="8292244709"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-[#ff9900] focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Select {formTab === "courses" ? "Course Track" : "Degree Program"}
                  </label>
                  <select
                    value={formData.selectedOption}
                    onChange={(e) => setFormData({ ...formData, selectedOption: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#ff9900] focus:outline-none transition"
                  >
                    <option value="">Select an option</option>
                    {formTab === "courses"
                      ? INTERNSHIP_DOMAINS.map((domain) => (
                          <option key={domain.id} value={domain.title}>
                            {domain.title} ({domain.duration})
                          </option>
                        ))
                      : ONLINE_DEGREES.map((deg) => (
                          <option key={deg.name} value={deg.name}>
                            {deg.name} - {deg.desc}
                          </option>
                        ))}
                  </select>
                </div>

                <Button
                  type="submit"
                  disabled={submitted}
                  variant="accent"
                  className="w-full h-11 mt-2 font-black text-sm shadow-md group justify-center"
                >
                  {submitted ? "Submitting..." : "Submit Inquiry Now"}
                  <ArrowRight className="h-4 w-4 ml-1.5 transition-transform group-hover:translate-x-1" />
                </Button>

                <p className="text-[11px] text-center text-slate-500 mt-2 font-semibold">
                  🔒 100% Privacy Protected. Callback within 24 hours.
                </p>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
