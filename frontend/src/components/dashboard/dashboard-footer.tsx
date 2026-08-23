import Link from "next/link";
import { Sparkles, ShieldCheck, Heart } from "lucide-react";
import { SITE_CONFIG } from "@/data/site-content";

export function DashboardFooter({ isAdmin = false }: { isAdmin?: boolean }) {
  return (
    <footer className="mt-12 border-t border-[#2563eb]/15 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xs px-4 sm:px-8 py-6 text-slate-600 dark:text-slate-400">
      <div className="mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-bold">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-center md:text-left">
          <span className="font-black text-slate-900 dark:text-white">Codenza</span>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <span>{isAdmin ? "Admin Control Hub" : "Student Learning Portal"}</span>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <span className="inline-flex items-center gap-1 text-[#2563eb]">
            <Sparkles className="h-3.5 w-3.5 text-[#00c6ff]" /> Free Registration
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <Link href="/privacy" className="hover:text-[#2563eb] transition">
            Privacy Policy
          </Link>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <Link href="/terms" className="hover:text-[#2563eb] transition">
            Terms of Service
          </Link>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <Link href="/contact" className="hover:text-[#2563eb] transition">
            Support
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-semibold">
          <span>© 2026 Codenza. Built with</span>
          <Heart className="h-3 w-3 text-red-500 fill-current inline" />
          <span>for future engineers.</span>
        </div>
      </div>
    </footer>
  );
}
