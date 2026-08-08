"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { WHY_INTERNSHIP } from "@/data/site-content";

export function WhyInternship() {
  return (
    <section className="px-4 py-20 bg-[#ffffff] pai-page-bg text-slate-800">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2563eb]">
            Career Advantage
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            Why Practical Experience & Training Matters Today
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-base font-black text-[#2563eb]">With Practical Training & Internships</h3>
            {WHY_INTERNSHIP.withExp.map((item) => (
              <motion.div
                key={item.title}
                whileInView={{ opacity: 1, x: 0 }}
                initial={{ opacity: 0, x: -12 }}
                viewport={{ once: true }}
                className="rounded-xl border border-[#2563eb]/25 bg-white p-4 shadow-sm"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900 text-sm">{item.title}</p>
                  <span className="text-lg font-black text-[#2563eb]">{item.stat}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600 font-medium leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-black text-rose-600">Without Practical Training & Projects</h3>
            <ul className="space-y-3">
              {WHY_INTERNSHIP.withoutExp.map((line) => (
                <li
                  key={line}
                  className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-xs text-slate-700 font-medium"
                >
                  {line}
                </li>
              ))}
            </ul>
            <Link href="/signup">
              <Button variant="accent" className="mt-4 w-full sm:w-auto font-black" size="lg">
                Secure My Spot Now
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
