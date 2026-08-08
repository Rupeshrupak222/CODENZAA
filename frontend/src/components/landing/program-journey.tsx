"use client";

import { motion } from "framer-motion";
import { PROGRAM_JOURNEY } from "@/data/site-content";

export function ProgramJourney() {
  return (
    <section className="border-t border-[#2563eb]/20 bg-[#ffffff] pai-page-bg px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb]">
            Simple Step-by-Step Flow
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            Registration to Certification
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 font-medium">
            Your complete learning & placement journey on one platform
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAM_JOURNEY.map((j, i) => (
            <motion.div
              key={j.step}
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-[#2563eb]/25 bg-white p-5 hover:border-[#2563eb] transition shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-[#2563eb]">
                  Step {j.step}
                </span>
                <span className="rounded-full bg-[#2563eb]/15 px-2.5 py-0.5 text-xs font-bold text-[#2563eb]">
                  {j.time}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-black text-slate-900">{j.title}</h3>
              <p className="mt-1 text-xs text-slate-600 font-medium leading-relaxed">{j.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
