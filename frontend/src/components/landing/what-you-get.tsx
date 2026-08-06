"use client";

import { motion } from "framer-motion";
import { WHAT_YOU_GET } from "@/data/site-content";
import { Gift } from "lucide-react";

export function WhatYouGet() {
  return (
    <section className="border-y border-[#ff9900]/20 bg-[#ffffff] pai-page-bg px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff7700]">
            Program Benefits
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            What You Get With Plus Alpha Intern
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-xs sm:text-sm text-slate-600 font-medium">
            Everything included from day one — no hidden upsells at registration
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHAT_YOU_GET.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-[#ff9900]/25 bg-white p-6 hover:border-[#ff9900] transition shadow-md"
            >
              <Gift className="mb-3 h-8 w-8 text-[#ff7700]" />
              <h3 className="font-black text-slate-900 text-base">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 font-medium">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
