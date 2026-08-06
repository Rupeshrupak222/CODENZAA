"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/data/site-content";

export function CtaBanner() {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-r from-[#ff9900] via-[#ff7700] to-[#e65c00] p-8 text-center shadow-[0_20px_60px_rgba(255,119,0,0.35)] md:p-12 text-white">
        <h2 className="text-2xl font-extrabold md:text-3xl text-white">
          Ready to start your {SITE_CONFIG.shortName} journey?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-orange-50 font-medium text-xs sm:text-sm">
          Join 5000+ students building real projects. Register free — pay only when you submit your final task.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-white text-[#ff7700] hover:bg-slate-50 font-extrabold shadow-md"
            >
              Register Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/courses">
            <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 font-bold">
              Browse All Courses
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
