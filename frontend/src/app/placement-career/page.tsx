import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/landing/footer";
import { TRUSTED_COMPANIES } from "@/data/site-content";
import { Briefcase, Building2, Award, Users, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Career & Placement Assistance | 500+ Hiring Partners",
  description: "Get 100% placement assistance, resume building, mock interviews, and direct referral opportunities with 500+ corporate hiring partners.",
};

export default function PlacementCareerPage() {
  return (
    <div className="min-h-screen pai-page-bg text-slate-800 dark:text-white flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 pt-32 pb-16 px-4">
        <div className="mx-auto max-w-7xl">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ff9900]/40 bg-[#ff9900]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#ff7700] mb-4">
              <Briefcase className="h-4 w-4 text-[#ff9900]" />
              100% Guaranteed Placement Assistance
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Bridge Your Skills to <span className="text-[#ff7700]">Corporate Careers</span>
            </h1>
            <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
              We connect certified learners with top tech companies, IT service leaders, and high-growth startups across India and globally.
            </p>
          </div>

          {/* Hiring Companies Grid */}
          <div className="mb-16">
            <h2 className="text-center text-lg font-black text-slate-900 dark:text-white mb-6">Our Top Corporate Hiring Partners</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {TRUSTED_COMPANIES.map((comp) => (
                <div
                  key={comp.name}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-[#ff9900]/25 bg-white dark:bg-[#161927] hover:border-[#ff9900] transition shadow-sm"
                >
                  <img src={comp.icon} alt={comp.name} className="h-8 w-8 object-contain mb-2" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{comp.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Placement Services Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-6 shadow-md">
              <FileText className="h-8 w-8 text-[#ff7700] mb-3" />
              <h3 className="text-lg font-black text-slate-900 dark:text-white">ATS Resume & GitHub Optimization</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Our HR specialists optimize your resume keywords and format to pass corporate Applicant Tracking Systems seamlessly.
              </p>
            </div>

            <div className="rounded-2xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-6 shadow-md">
              <Users className="h-8 w-8 text-[#ff7700] mb-3" />
              <h3 className="text-lg font-black text-slate-900 dark:text-white">1-on-1 Mock Interviews</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Practice technical coding rounds, System Design, and HR behavioral questions with experienced industry tech leads.
              </p>
            </div>

            <div className="rounded-2xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-6 shadow-md">
              <Building2 className="h-8 w-8 text-[#ff7700] mb-3" />
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Direct Employer Referrals</h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Top performing students get direct interview referrals to 500+ hiring partners without competing in open job portals.
              </p>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="mt-16 rounded-3xl bg-gradient-to-r from-[#ff9900] via-[#ff7700] to-[#e65c00] p-8 text-center text-white shadow-xl">
            <h3 className="text-2xl font-black">Ready to Kickstart Your Career?</h3>
            <p className="mt-2 text-xs sm:text-sm text-orange-50 font-medium max-w-xl mx-auto">
              Register free for your internship track today and get immediate access to our placement support network.
            </p>
            <div className="mt-6 flex justify-center">
              <Link href="/signup">
                <Button size="lg" className="bg-white text-[#ff7700] font-black hover:bg-slate-50 shadow-md">
                  Register Free & Start Placement <ArrowRight className="h-4 w-4 ml-1.5" />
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
