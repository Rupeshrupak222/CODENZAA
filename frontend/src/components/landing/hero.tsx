"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Sparkles, Award, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO_HIGHLIGHTS, HERO_STATS, SITE_CONFIG } from "@/data/site-content";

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

  return (
    <section className="relative px-4 pb-16 pt-32 md:pt-36 bg-[#ffffff] pai-page-bg text-slate-800 overflow-hidden min-h-[90vh] flex items-center">
      {/* Background Animated Gradient Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-[#00c6ff]/15 via-[#2563eb]/10 to-transparent blur-3xl rounded-full opacity-60" />

      <div className="relative mx-auto max-w-7xl w-full">
        {/* Top Placement & Trust Badge */}
        <div className="mb-6 flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-3 rounded-full border border-[#2563eb]/30 bg-[#2563eb]/10 px-4 py-2 text-xs md:text-sm font-bold text-[#2563eb] backdrop-blur-md shadow-sm"
          >
            <Award className="h-4 w-4 text-[#2563eb]" />
            <span>100% Guaranteed Placement Assistance</span>
            <span className="hidden sm:inline text-slate-400">|</span>
            <span className="hidden sm:inline text-slate-700">AI & Software Solutions</span>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* LEFT SIDE: Heading, Typing Text, Stats */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#2563eb]/30 bg-[#2563eb]/10 px-3.5 py-1 text-xs font-bold text-[#2563eb] mb-4 shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#00c6ff]" />
              <span>Codenza — AI • Software • Solutions</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-[1.15] tracking-tight text-slate-900"
            >
              Architecting Skills. <br />
              <span className="bg-gradient-to-r from-[#00c6ff] via-[#2563eb] to-[#7c3aed] bg-clip-text text-transparent">
                Next-Gen Tech Careers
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
              <span className="text-[#2563eb] underline decoration-[#00c6ff] min-w-[200px] text-left">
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
                  <CheckCircle2 className="h-4 w-4 text-[#2563eb] shrink-0" />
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
                  className="rounded-xl border border-[#2563eb]/25 bg-[#ffffff] p-3 text-center shadow-md hover:border-[#2563eb] transition"
                >
                  <p className="text-xl sm:text-2xl font-black text-[#2563eb]">{s.value}</p>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 font-bold">{s.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT SIDE: AI Hero Image */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
              className="relative"
            >
              {/* Glow behind the image */}
              <div className="absolute -inset-4 bg-gradient-to-br from-[#2563eb]/20 via-[#00c6ff]/10 to-[#7c3aed]/15 blur-3xl rounded-full opacity-70" />

              {/* Image Card */}
              <div className="relative rounded-3xl border border-[#2563eb]/20 bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-6 shadow-xl overflow-hidden">
                {/* Decorative gradient circles */}
                <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-[#2563eb]/10 blur-2xl" />
                <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-[#00c6ff]/10 blur-2xl" />

                <div className="relative z-10 flex flex-col items-center text-center">
                  {/* AI Image */}
                  <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-lg">
                    <img
                      src="/hero-ai.svg"
                      alt="AI and Technology - Students learning with AI"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Text below image */}
                  <div className="mt-5 space-y-2">
                    <h3 className="text-lg font-bold text-slate-900">Start Learning Today</h3>
                    <p className="text-xs text-slate-500 font-medium max-w-xs">
                      Join 10,000+ students building real projects with industry mentors
                    </p>
                  </div>

                  {/* Quick action buttons */}
                  <div className="flex gap-2 mt-5">
                    <Link href="/courses">
                      <Button size="sm" className="h-9 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md">
                        <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                        Explore Courses
                      </Button>
                    </Link>
                    <Link href="/domains">
                      <Button size="sm" variant="outline" className="h-9 border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-bold rounded-xl">
                        View Domains
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
