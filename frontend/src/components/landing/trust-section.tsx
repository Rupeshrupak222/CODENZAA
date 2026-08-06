"use client";

import { motion } from "framer-motion";
import { Shield, GraduationCap, FileCheck, Eye, Building2 } from "lucide-react";
import { SITE_CONFIG, TRUST_BADGES, TRUSTED_COMPANIES } from "@/data/site-content";

const icons = [GraduationCap, Shield, FileCheck, Eye];

export function TrustSection() {
  return (
    <section className="py-16 bg-[#ffffff] pai-page-bg border-y border-[#ff9900]/20 text-slate-800 overflow-hidden">
      {/* 500+ Hiring Partners Marquee Banner */}
      <div className="mx-auto max-w-7xl px-4 text-center mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-[#ff7700] mb-2 flex items-center justify-center gap-2">
          <Building2 className="h-4 w-4" />
          Our Students Placed At
        </p>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
          Trusted by 500+ Leading Indian & Global Tech Companies
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl mx-auto font-medium">
          Our alumni work at Fortune 500 multinationals, top IT services firms, and hyper-growth unicorns.
        </p>
      </div>

      {/* Infinite Scrolling Logo Marquee */}
      <div className="relative w-full overflow-hidden py-4 mb-14 bg-white border-y border-[#ff9900]/20 shadow-sm">
        <div className="flex w-max gap-8 animate-marquee">
          {[...TRUSTED_COMPANIES, ...TRUSTED_COMPANIES].map((comp, idx) => (
            <div
              key={comp.name + idx}
              className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-slate-50 border border-[#ff9900]/25 hover:border-[#ff9900] transition shrink-0 shadow-sm"
            >
              <img src={comp.icon} alt={comp.name} className="h-5 w-5 object-contain" />
              <span className="text-xs font-bold text-slate-700">{comp.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Student-First Benefits Grid */}
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff7700]">
            Student-First Career Support
          </p>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            Why Students & Colleges Trust Plus Alpha Intern
          </h3>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 font-medium">
            Powered by <strong className="text-[#ff7700] font-black">{SITE_CONFIG.poweredBy}</strong> — structured industry programs, UGC degree counseling, and 100% placement support.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRUST_BADGES.map((b, i) => {
            const Icon = icons[i % icons.length] || Shield;
            return (
              <motion.div
                key={b.title}
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 12 }}
                viewport={{ once: true }}
                className="rounded-2xl border border-[#ff9900]/25 bg-white p-6 hover:border-[#ff9900] transition shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff9900]/10 border border-[#ff9900]/30 text-[#ff7700]">
                  <Icon className="h-6 w-6" />
                </div>
                <h4 className="font-black text-slate-900 text-base">{b.title}</h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 font-medium">{b.desc}</p>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-10 text-center text-xs text-slate-500 max-w-3xl mx-auto">{SITE_CONFIG.disclaimer}</p>
      </div>

      {/* Marquee Animation CSS */}
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
