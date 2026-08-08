import { PageShell } from "@/components/layout/page-shell";
import { SITE_CONFIG } from "@/data/site-content";
import { ShieldCheck, Mail, Phone, Lock, Eye, FileText, Database } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | Codenza",
  description: "Comprehensive Privacy Policy for Codenza explaining data collection, security, usage, and user rights.",
};

export default function PrivacyPage() {
  return (
    <PageShell>
      <div className="max-w-4xl mx-auto py-4">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2563eb]/30 bg-[#2563eb]/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-[#2563eb] mb-3 shadow-sm">
            <ShieldCheck className="h-4 w-4 text-[#2563eb]" /> Legal & Compliance
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">Privacy Policy</h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 font-bold">
            Last Updated: January 2026 · Effective Date: January 1, 2026
          </p>
        </div>

        <div className="space-y-8 text-slate-800 font-medium leading-relaxed">
          {/* Summary Box */}
          <div className="rounded-2xl border border-[#2563eb]/25 bg-[#ffffff] p-6 shadow-md">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-2">
              <Lock className="h-5 w-5 text-[#2563eb]" /> Our Privacy Commitment
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              At <strong className="text-slate-900">{SITE_CONFIG.name}</strong>, we prioritize the privacy and confidentiality of our learners, interns, and partners. This document outlines the types of information we collect, how it is processed, and your rights regarding your personal data.
            </p>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Database className="h-5 w-5 text-[#2563eb]" /> 1. Information We Collect
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              We collect information directly provided by you during registration, task submission, and consultation requests:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-semibold list-disc pl-5">
              <li>
                <strong>Personal Identity Information:</strong> Full Name, Email Address, Phone/WhatsApp Number, Profile Photo, and Postal Address.
              </li>
              <li>
                <strong>Educational & Academic Credentials:</strong> College/Institute Name, University, Degree, Branch, Year of Study, and Passing Year.
              </li>
              <li>
                <strong>Academic Tasks & Project Files:</strong> Code repositories (GitHub URLs), project documentation, task submissions, and assessment scores.
              </li>
              <li>
                <strong>Technical & Usage Data:</strong> IP Address, browser type, device information, operating system, and log statistics.
              </li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Eye className="h-5 w-5 text-[#2563eb]" /> 2. How We Use Your Information
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              The collected data is used exclusively for legitimate educational and service purposes:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-semibold list-disc pl-5">
              <li>To issue verifiable certificates with unique QR codes and verification links.</li>
              <li>To provide internship task evaluation, mentor feedback, and domain guidance.</li>
              <li>To facilitate corporate recruitment, resume building, and job placement assistance.</li>
              <li>To send OTPs, system updates, assessment results, and transactional communications.</li>
              <li>To prevent fraudulent task submissions and safeguard system integrity.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#2563eb]" /> 3. Data Protection & Security
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              We implement industry-standard technical measures including 256-bit SSL encryption, secure JWT token authentication, salted password hashing (Bcrypt), and restricted database access to ensure your information remains protected from unauthorized access or breach.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#2563eb]" /> 4. Sharing & Disclosure Policy
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              We <strong>NEVER</strong> sell or rent your personal data to third-party marketing companies. Data is only shared in the following limited situations:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 font-semibold list-disc pl-5">
              <li>
                <strong>Corporate Hiring Partners:</strong> Shared strictly with verified 500+ hiring partners for placement interviews upon your explicit consent.
              </li>
              <li>
                <strong>Third-Party Payment Gateways:</strong> Transacted securely via RBI-regulated payment gateways (Razorpay / UPI) for fee processing.
              </li>
              <li>
                <strong>Legal Requirements:</strong> Disclosed if mandated by applicable law or law enforcement authorities in India.
              </li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <Mail className="h-5 w-5 text-[#2563eb]" /> 5. Your Rights & Data Requests
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-semibold">
              You have the right to inspect, update, or request permanent deletion of your personal account data at any time. For any data privacy inquiries or deletion requests, contact our privacy compliance team:
            </p>
            <div className="mt-4 rounded-xl border border-[#2563eb]/25 bg-white p-5 shadow-sm space-y-2">
              <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#2563eb]" /> Email:{" "}
                <a href={`mailto:${SITE_CONFIG.email}`} className="text-[#2563eb] hover:underline font-black">
                  {SITE_CONFIG.email}
                </a>
              </p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#2563eb]" /> Phone / WhatsApp:{" "}
                <a href={`tel:${SITE_CONFIG.phone}`} className="text-[#2563eb] hover:underline font-black">
                  {SITE_CONFIG.phone}
                </a>
              </p>
              <p className="text-xs font-bold text-slate-700">
                Address: {SITE_CONFIG.address}
              </p>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
