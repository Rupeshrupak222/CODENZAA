import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/landing/footer";
import { Globe, Plane, GraduationCap, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "International Services | Study Abroad & Overseas Placements",
  description: "Explore international study programs, overseas university admissions, student visa counseling, and global work permits through ASN Immigration Services.",
};

export default function InternationalServicesPage() {
  return (
    <div className="min-h-screen pai-page-bg text-slate-800 dark:text-white flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 pt-32 pb-16 px-4">
        <div className="mx-auto max-w-7xl">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ff9900]/40 bg-[#ff9900]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#ff7700] mb-4">
              <Globe className="h-4 w-4 text-[#ff9900]" />
              ASN Immigration Services Division
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              International Services & <span className="text-[#ff7700]">Study Abroad</span>
            </h1>
            <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
              Expand your career globally. Get comprehensive counseling for overseas university admissions, student visas, and international job placements in UK, USA, Canada, Europe, and Australia.
            </p>
          </div>

          {/* International Offerings */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">
            {[
              {
                title: "Overseas Degree Programs",
                desc: "Direct admissions to top accredited universities in UK, Canada, Australia, and USA.",
                icon: GraduationCap,
              },
              {
                title: "Student Visa Counseling",
                desc: "End-to-end visa documentation, SOP writing, financial proof guidance, and mock visa interviews.",
                icon: Plane,
              },
              {
                title: "Global Internship & Work Permits",
                desc: "Assistance with post-study work visas, remote global internships, and international IT career placements.",
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-6 hover:border-[#ff9900] transition shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff9900]/10 border border-[#ff9900]/30 text-[#ff7700]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/10">
                    <Link href="/contact">
                      <Button variant="outline" size="sm" className="w-full border-[#ff9900]/40 text-[#ff7700] hover:bg-[#ff9900] hover:text-white font-bold text-xs">
                        Inquire Now <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Consultation Form Banner */}
          <div className="rounded-3xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-8 text-center shadow-lg">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">Book Free Study Abroad Counseling</h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto font-medium">
              Schedule a personalized session with certified study abroad advisors.
            </p>
            <div className="mt-6 flex justify-center">
              <Link href="/contact">
                <Button variant="accent" size="lg" className="font-extrabold text-sm shadow-md">
                  Book Counseling Session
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
