import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/landing/footer";
import { ONLINE_DEGREES } from "@/data/site-content";
import { GraduationCap, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Online & Distance Degree Programs | UGC & NAAC A+ Approved",
  description: "Pursue UGC-approved online MBA, MCA, BCA, BBA, M.Sc, M.Com degree programs from accredited Indian universities with placement assistance.",
};

export default function OnlineDegreeProgramsPage() {
  return (
    <div className="min-h-screen pai-page-bg text-slate-800 dark:text-white flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 pt-32 pb-16 px-4">
        <div className="mx-auto max-w-7xl">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ff9900]/40 bg-[#ff9900]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#ff7700] mb-4">
              <GraduationCap className="h-4 w-4 text-[#ff9900]" />
              UGC & NAAC A+ Accredited Universities
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Online & Distance <span className="text-[#ff7700]">Degree Programs</span>
            </h1>
            <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
              Build your academic qualifications alongside practical IT skills. Earn UGC-recognized Master&apos;s and Bachelor&apos;s degrees with 100% online flexibility.
            </p>
          </div>

          {/* Degree Cards Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ONLINE_DEGREES.map((deg) => (
              <div
                key={deg.name}
                className="rounded-2xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-6 hover:border-[#ff9900] transition shadow-md hover:shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-black text-[#ff7700] bg-[#ff9900]/10 px-3 py-1 rounded-full">
                      {deg.name}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{deg.duration}</span>
                  </div>

                  <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                    Online {deg.name} Program
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                    {deg.desc}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-bold">
                      <CheckCircle2 className="h-4 w-4 text-[#ff7700] shrink-0" />
                      <span>UGC & DEB Approved Universities</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-bold">
                      <CheckCircle2 className="h-4 w-4 text-[#ff7700] shrink-0" />
                      <span>Online Exams & Flexible Schedule</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-bold">
                      <CheckCircle2 className="h-4 w-4 text-[#ff7700] shrink-0" />
                      <span>Includes 100% Placement Assistance</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/10">
                  <Link href="/contact">
                    <Button variant="accent" className="w-full font-bold text-xs h-10 shadow-sm">
                      Apply & Book Free Counseling
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Accreditation Banner */}
          <div className="mt-16 rounded-3xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-8 text-center shadow-lg">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Need Help Choosing the Right Online Degree?</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium">
              Talk to our educational counselors to compare fees, specializations, and NAAC ratings of top online universities.
            </p>
            <div className="mt-6 flex justify-center gap-4">
              <Link href="/contact">
                <Button variant="accent" size="lg" className="font-extrabold text-sm shadow-md">
                  Request Free Callback
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
