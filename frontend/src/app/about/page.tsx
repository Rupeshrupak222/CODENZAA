import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import {
  ABOUT_FEATURES,
  ABOUT_SECTIONS,
  SITE_CONFIG,
  TRUST_BADGES,
} from "@/data/site-content";
import { CheckCircle2 } from "lucide-react";

export default function AboutPage() {
  return (
    <PageShell>
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#ff7700]">About Us</p>
      <h1 className="mt-2 text-3xl font-black text-slate-900 dark:text-white md:text-4xl">
        About {SITE_CONFIG.name}
      </h1>
      {SITE_CONFIG.heroSubtitle && (
        <p className="mt-4 max-w-3xl text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
          {SITE_CONFIG.heroSubtitle}
        </p>
      )}

      <div className="mt-12 space-y-8">
        {ABOUT_SECTIONS.map((section) => (
          <div key={section.title} className="rounded-2xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-6 md:p-8 shadow-md">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{section.title}</h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">{section.body}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-6 mt-16 text-2xl font-black text-slate-900 dark:text-white">Platform Capabilities</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {ABOUT_FEATURES.map((item) => (
          <li
            key={item}
            className="flex items-start gap-3 rounded-xl border border-[#ff9900]/25 bg-white dark:bg-[#161927] px-4 py-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7700]" />
            {item}
          </li>
        ))}
      </ul>

      <h2 className="mb-6 mt-16 text-2xl font-black text-slate-900 dark:text-white">Platform Guarantees</h2>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {TRUST_BADGES.map((b) => (
          <div key={b.title} className="rounded-xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-4 shadow-sm">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">{b.title}</h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 font-medium">{b.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <Link href="/signup">
          <Button variant="accent" size="lg" className="font-extrabold text-sm shadow-md">
            Get Started Free
          </Button>
        </Link>
      </div>
    </PageShell>
  );
}
