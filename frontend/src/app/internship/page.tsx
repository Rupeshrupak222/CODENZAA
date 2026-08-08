import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  HOW_IT_WORKS,
  INTERNSHIP_BENEFITS,
  PROGRAM_JOURNEY,
  SITE_CONFIG,
  WHAT_YOU_GET,
} from "@/data/site-content";
import { CheckCircle2 } from "lucide-react";
import { InternshipDomains } from "@/components/landing/internship-domains";

export default function InternshipProgramPage() {
  return (
    <PageShell>
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#ff7700]">
        Internship Program
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-900 md:text-4xl">
        Industry-Oriented Online Internship
      </h1>
      {SITE_CONFIG.heroSubtitle && (
        <p className="mt-4 max-w-3xl text-sm sm:text-base text-slate-700 font-bold leading-relaxed">{SITE_CONFIG.heroSubtitle}</p>
      )}

      <h2 className="mb-6 mt-12 text-xl font-black text-slate-900">Program Benefits</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {INTERNSHIP_BENEFITS.map((item) => (
          <Card key={item} className="rounded-2xl border border-[#ff9900]/30 bg-white shadow-sm">
            <CardContent className="flex items-center gap-3 pt-5 pb-5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#ff7700]" />
              <span className="text-xs sm:text-sm font-extrabold text-slate-800">{item}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="mb-6 mt-16 text-2xl font-black text-slate-900">How It Works</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HOW_IT_WORKS.map((step) => (
          <Card key={step.step} className="rounded-2xl border border-[#ff9900]/30 bg-white p-5 shadow-sm">
            <div className="text-xs font-black uppercase text-[#ff7700]">Step {step.step}</div>
            <h3 className="mt-2 text-base font-black text-slate-900">{step.title}</h3>
            <p className="mt-1 text-xs text-slate-700 font-bold leading-relaxed">{step.description}</p>
          </Card>
        ))}
      </div>

      <div className="mt-16">
        <InternshipDomains />
      </div>

      <h2 className="mb-6 mt-16 text-2xl font-black text-slate-900">Program Journey</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PROGRAM_JOURNEY.map((j) => (
          <Card key={j.step} className="rounded-2xl border border-[#ff9900]/30 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-[#ff7700]">Step {j.step}</span>
              <span className="rounded-full bg-[#ff9900]/10 px-2 py-0.5 text-xs font-black text-[#ff7700]">
                {j.time}
              </span>
            </div>
            <h3 className="mt-2 text-base font-black text-slate-900">{j.title}</h3>
            <p className="mt-1 text-xs text-slate-700 font-bold">{j.desc}</p>
          </Card>
        ))}
      </div>

      <h2 className="mb-6 mt-16 text-2xl font-black text-slate-900">What You Get</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WHAT_YOU_GET.map((w) => (
          <Card key={w.title} className="rounded-2xl border border-[#ff9900]/30 bg-white p-5 shadow-sm">
            <h3 className="text-base font-black text-slate-900">{w.title}</h3>
            <p className="mt-1 text-xs text-slate-700 font-bold leading-relaxed">{w.desc}</p>
          </Card>
        ))}
      </div>

      <div className="mt-16 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-r from-[#ff9900] via-[#ff7700] to-[#e65c00] p-8 text-center text-white shadow-xl">
        <h3 className="text-2xl font-black">Enroll in Internship Program</h3>
        <p className="mt-2 text-xs sm:text-sm text-orange-50 font-bold max-w-xl">
          Register free, pick your domain, get offer letter, and build real projects.
        </p>
        <Link href="/signup" className="mt-6">
          <Button size="lg" className="bg-white text-[#ff7700] font-black hover:bg-slate-50 shadow-md">
            Register Free
          </Button>
        </Link>
      </div>
    </PageShell>
  );
}
