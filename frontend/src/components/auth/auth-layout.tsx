"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/brand/logo";
import { Sparkles, Shield, Building2, GraduationCap, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/landing/footer";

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
      <div className="relative z-10 flex flex-1 flex-col lg:flex-row">
        {/* Left panel — branding */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="hidden lg:flex lg:w-[48%] xl:w-[52%] flex-col justify-between p-12 xl:p-16"
        >
          <div className="flex items-center justify-between">
            <BrandLogo size={44} />
            <Link href="/">
              <Button variant="outline" size="sm" className="border-[#ff9900]/40 text-[#ff7700] hover:bg-[#ff9900] hover:text-white font-extrabold text-xs rounded-full gap-1.5 shadow-sm">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
          <div className="space-y-8 my-auto py-8">
            <div>
              <h1 className="text-4xl xl:text-5xl font-black tracking-tight text-slate-900 leading-tight">
                Launch your career with{" "}
                <span className="pai-brand-text">real internships</span>
              </h1>
              <p className="mt-4 text-base sm:text-lg font-bold text-slate-700 max-w-md leading-relaxed">
                Join thousands of students building portfolios, earning certificates, and landing offers through Plus Alpha Intern.
              </p>
            </div>
            <ul className="space-y-4">
              {features.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-slate-900 font-bold">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff9900]/15 text-[#ff7700] border border-[#ff9900]/30 shrink-0">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm sm:text-base font-extrabold">{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-slate-600 font-bold">© {new Date().getFullYear()} Plus Alpha Intern. All rights reserved.</p>
        </motion.div>

        {/* Right panel — form */}
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 lg:py-16">
          <div className="mb-6 flex items-center justify-between w-full max-w-md lg:hidden">
            <BrandLogo size={36} />
            <Link href="/">
              <Button variant="outline" size="sm" className="border-[#ff9900]/40 text-[#ff7700] hover:bg-[#ff9900] hover:text-white font-extrabold text-xs rounded-full gap-1">
                <ArrowLeft className="h-3.5 w-3.5" />
                Home
              </Button>
            </Link>
          </div>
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
