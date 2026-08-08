import { PageShell } from "@/components/layout/page-shell";
import { SITE_CONFIG } from "@/data/site-content";
import { FileText, CheckCircle2, ShieldAlert, Award, Gavel, Mail } from "lucide-react";

export const metadata = {
  title: "Terms & Conditions | Codenza",
  description: "Terms and conditions governing the use of Codenza platform, internship registration, task submission, certification, and placement assistance.",
};

export default function TermsPage() {
  return (
    <PageShell>
      <div className="max-w-4xl mx-auto py-4">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2563eb]/30 bg-[#2563eb]/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-[#2563eb] mb-3 shadow-sm">
            <FileText className="h-4 w-4 text-[#2563eb]" /> User Agreement
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">Terms & Conditions</h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 font-bold">
            Last Updated: January 2026 · Effective Date: January 1, 2026
          </p>
        </div>

        <div className="space-y-8 text-slate-800 font-medium leading-relaxed">
          {/* Summary Box */}
          <div className="rounded-2xl border border-[#2563eb]/25 bg-[#ffffff] p-6 shadow-md">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-5 w-5 text-[#2563eb]" /> Acceptance of Terms
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              Welcome to <strong className="text-slate-900">{SITE_CONFIG.name}</strong>. By creating an account, enrolling in our internship programs, or accessing our services, you agree to be legally bound by these Terms & Conditions. If you do not agree with any part of these terms, please do not use our platform.
            </p>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#2563eb]" /> 1. Eligibility & Registration
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-semibold list-disc pl-5">
              <li>
                Registration for the internship program is completely free.
              </li>
              <li>
                You must provide accurate, current, and complete information during registration, including your full legal name, college details, and contact numbers.
              </li>
              <li>
                You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-[#2563eb]" /> 2. Internship Tasks & Certification Policy
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-semibold list-disc pl-5">
              <li>
                <strong>Task Submission & Evaluation:</strong> Interns must complete mandatory practical tasks and submit original code/documentation links via the student dashboard.
              </li>
              <li>
                <strong>Pay-on-Submission Model:</strong> Certification issuance, mentor review, and verification services are triggered upon task submission and nominal fee settlement.
              </li>
              <li>
                <strong>Verifiable Credentials:</strong> Upon successful evaluation, a digital Certificate of Completion with a unique QR code and online verification link is issued.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#2563eb]" /> 3. Code of Conduct & Academic Integrity
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-semibold list-disc pl-5">
              <li>
                Plagiarism, submitting copied source code without proper attribution, or attempting to bypass evaluation mechanisms will result in immediate disqualification.
              </li>
              <li>
                Users must refrain from abusive language, spamming, or unauthorized distribution of platform course materials.
              </li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Gavel className="h-5 w-5 text-[#2563eb]" /> 4. Intellectual Property & Governing Law
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              All branding, course curricula, platform interfaces, and logos are the intellectual property of Codenza. These Terms are governed by and construed in accordance with the laws of India, under the exclusive jurisdiction of the courts in Jaipur, Rajasthan.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Mail className="h-5 w-5 text-[#2563eb]" /> 5. Support & Legal Queries
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              For any questions regarding these Terms & Conditions, please contact us:
            </p>
            <div className="mt-4 rounded-xl border border-[#2563eb]/25 bg-white p-5 shadow-sm space-y-2 text-xs font-bold text-slate-900">
              <p>Email: <a href={`mailto:${SITE_CONFIG.email}`} className="text-[#2563eb] underline font-black">{SITE_CONFIG.email}</a></p>
              <p>Phone: <a href={`tel:${SITE_CONFIG.phone}`} className="text-[#2563eb] underline font-black">{SITE_CONFIG.phone}</a></p>
              <p>Address: {SITE_CONFIG.address}</p>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
