import Link from "next/link";
import { Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { SITE_CONFIG } from "@/data/site-content";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "All Courses" },
  { href: "/onlineDegreePrograms", label: "Online Degrees" },
  { href: "/placement-career", label: "Placement Assistance" },
  { href: "/about", label: "About Us" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/refund", label: "Refund Policy" },
];

const talentLinks = [
  { href: "/internship", label: "Internship Program" },
  { href: "/assessment", label: "Skill Assessment" },
  { href: "/certificates/verify", label: "Verify Certificate" },
  { href: "/submit-task", label: "Submit Task" },
];

export function Footer() {
  return (
    <footer className="relative border-t border-[#2563eb]/25 bg-[#ffffff] text-slate-800 px-4 py-16">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#00c6ff] via-[#2563eb] to-[#7c3aed]" />

      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
        {/* Col 1: Brand & Tagline */}
        <div>
          <BrandLogo size={40} className="items-start" />
          <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-600 font-medium">
            {SITE_CONFIG.tagline}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#2563eb]">
            <Sparkles className="h-3.5 w-3.5 text-[#00c6ff]" />
            Free registration · Pay on task submit
          </p>

          {/* Social Media Links: LinkedIn, YouTube, Instagram */}
          <div className="mt-6">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              Connect With Us
            </h5>
            <div className="flex items-center gap-3">
              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f8fafc] border border-[#2563eb]/30 text-[#2563eb] hover:bg-[#2563eb] hover:text-white transition shadow-sm"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f8fafc] border border-[#2563eb]/30 text-[#2563eb] hover:bg-[#2563eb] hover:text-white transition shadow-sm"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09v1.68c0 .6-.03 1.29-.1 2.09-.06.8-.15 1.43-.28 1.9a2.43 2.43 0 0 1-1.72 1.72c-.47.13-1.42.22-2.85.28-1.43.07-2.91.1-4.44.1s-3.01-.03-4.44-.1c-1.43-.06-2.38-.15-2.85-.28a2.43 2.43 0 0 1-1.72-1.72c-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09v-1.68c0-.6.03-1.29.1-2.09.06-.8.15-1.43.28-1.9a2.43 2.43 0 0 1 1.72-1.72c.47-.13 1.42-.22 2.85-.28 1.43-.07 2.91-.1 4.44-.1s3.01.03 4.44.1c1.43.06 2.38.15 2.85.28a2.43 2.43 0 0 1 1.72 1.72z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f8fafc] border border-[#2563eb]/30 text-[#2563eb] hover:bg-[#2563eb] hover:text-white transition shadow-sm"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#2563eb]">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-xs sm:text-sm">
            {quickLinks.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="text-slate-600 hover:text-[#2563eb] transition font-semibold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Programs & Legal */}
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#2563eb]">
            Programs
          </h4>
          <ul className="space-y-2.5 text-xs sm:text-sm">
            {talentLinks.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="text-slate-600 hover:text-[#2563eb] transition font-semibold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-2 text-xs">
            {legalLinks.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="text-slate-500 hover:text-[#2563eb] transition font-medium">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 4: Contact Info */}
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#2563eb]">
            Contact Us
          </h4>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2563eb]" />
              <span className="font-semibold">{SITE_CONFIG.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#2563eb]" />
              <a
                href={`tel:${SITE_CONFIG.phone}`}
                className="font-bold text-slate-800 hover:text-[#2563eb] transition"
              >
                {SITE_CONFIG.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#2563eb]" />
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="font-bold text-slate-800 hover:text-[#2563eb] transition break-all"
              >
                {SITE_CONFIG.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-7xl border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-slate-700">
        <p>
          © 2026 <span className="font-extrabold text-[#2563eb]">Codenza</span>. All rights reserved.
        </p>
        <div className="flex items-center gap-4 text-xs font-bold">
          <Link href="/privacy" className="text-slate-600 hover:text-[#2563eb] transition">
            Privacy
          </Link>
          <span className="text-slate-300">•</span>
          <Link href="/terms" className="text-slate-600 hover:text-[#2563eb] transition">
            Terms
          </Link>
          <span className="text-slate-300">•</span>
          <Link href="/contact" className="text-slate-600 hover:text-[#2563eb] transition">
            Support
          </Link>
        </div>
      </div>
    </footer>
  );
}
