"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/landing/footer";
import { Sparkles, Shield, Building2, GraduationCap } from "lucide-react";

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

const features = [
  { icon: GraduationCap, text: "Industry-ready internship programs" },
  { icon: Shield, text: "Verified certificates & mentor support" },
  { icon: Building2, text: "500+ partner companies hiring interns" },
  { icon: Sparkles, text: "AI-powered learning & task tracking" },
];

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen pai-page-bg flex flex-col justify-between">
      <Navbar />
      <div className="relative z-10 flex flex-1 flex-col lg:flex-row pt-28 md:pt-36 pb-12">
        {/* Left panel — branding */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="hidden lg:flex lg:w-[48%] xl:w-[52%] flex-col justify-between p-10 xl:p-14"
        >
          <div className="space-y-8 my-auto py-4">
            <div>
              <h1 className="text-4xl xl:text-5xl font-black tracking-tight text-slate-900 leading-tight">
                Launch your career with{" "}
                <span className="pai-brand-text">real internships</span>
              </h1>
              <p className="mt-4 text-base sm:text-lg font-bold text-slate-700 max-w-md leading-relaxed">
                Join thousands of students building portfolios, earning certificates, and landing offers through Codenza.
              </p>
            </div>
            <ul className="space-y-4">
              {features.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-slate-900 font-bold">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563eb]/15 text-[#2563eb] border border-[#2563eb]/30 shrink-0">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm sm:text-base font-extrabold">{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-600 font-bold">© {new Date().getFullYear()} Codenza. All rights reserved.</p>
        </motion.div>

        {/* Right panel — form */}
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 lg:py-12">
          {(title || subtitle) && (
            <div className="mb-6 text-center lg:hidden max-w-md">
              {title && <h2 className="text-2xl font-black text-slate-900">{title}</h2>}
              {subtitle && <p className="mt-1 text-xs text-slate-700 font-bold">{subtitle}</p>}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="w-full max-w-md"
          >
            {children}
          </motion.div>
        </div>
      </div>

      {/* Footer on Auth Pages */}
      <Footer />
    </div>
  );
}
