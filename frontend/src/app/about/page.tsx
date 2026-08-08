import Link from "next/link";
import Image from "next/image";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import {
  ABOUT_FEATURES,
  ABOUT_SECTIONS,
  COMPANY_VALUES,
  FOUNDERS,
  HERO_STATS,
  SITE_CONFIG,
  TRUST_BADGES,
} from "@/data/site-content";
import {
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  Briefcase,
  GraduationCap,
  Mail,
  ArrowRight,
  Users,
  Target,
  Quote,
  Building2,
  Award,
} from "lucide-react";

export default function AboutPage() {
  const iconMap: Record<string, React.ReactNode> = {
    ShieldCheck: <ShieldCheck className="h-6 w-6 text-[#ff7700]" />,
    Zap: <Zap className="h-6 w-6 text-[#ff7700]" />,
    Briefcase: <Briefcase className="h-6 w-6 text-[#ff7700]" />,
    GraduationCap: <GraduationCap className="h-6 w-6 text-[#ff7700]" />,
  };

  return (
    <PageShell>
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#2563eb]/30 bg-gradient-to-b from-cyan-500/10 via-blue-500/5 to-transparent p-6 sm:p-10 md:p-14 shadow-xl">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2563eb]/40 bg-[#2563eb]/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-[#2563eb] backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-[#00c6ff]" />
            Skill Development & Career Operating System
          </div>

          <h1 className="mt-6 text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            Empowering Students to Build <br />
            <span className="pai-brand-text">Real-World Tech Careers</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base md:text-lg font-medium text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
            {SITE_CONFIG.name} is on a mission to democratize practical education. We bridge the gap between classroom theory and industry requirements through hands-on project building, AI skill roadmaps, UGC-approved online degree counseling, and guaranteed 100% placement support.
          </p>

          {/* Quick Stats Bar */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {HERO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#2563eb]/25 bg-white/80 dark:bg-[#161927]/90 p-4 shadow-sm backdrop-blur-sm transition-transform hover:-translate-y-1"
              >
                <div className="text-2xl sm:text-3xl font-black text-[#2563eb]">{stat.value}</div>
                <div className="mt-1 text-xs font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Founders Showcase */}
      <section className="mt-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2563eb]/40 bg-[#2563eb]/10 px-3.5 py-1 text-xs font-black uppercase tracking-widest text-[#2563eb]">
            <Users className="h-3.5 w-3.5" />
            Leadership & Vision
          </div>
          <h2 className="mt-3 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Meet Our Founders
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 font-medium">
            The visionary leaders driving Codenza&apos;s commitment to practical skill training, tech innovation, and career success across India.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {FOUNDERS.map((founder) => (
            <div
              key={founder.name}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#2563eb]/30 bg-white dark:bg-[#161927] p-6 sm:p-8 shadow-xl transition-all duration-300 hover:border-[#2563eb] hover:shadow-2xl hover:shadow-[#2563eb]/10"
            >
              {/* Top Card Banner Glow */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#00c6ff] via-[#2563eb] to-[#7c3aed]" />

              <div>
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  {/* Founder Avatar Portrait */}
                  <div className="relative shrink-0">
                    <div className="h-28 w-28 sm:h-32 sm:w-32 overflow-hidden rounded-2xl border-2 border-[#2563eb]/50 shadow-md transition-transform group-hover:scale-105">
                      <Image
                        src={founder.image}
                        alt={founder.name}
                        width={128}
                        height={128}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <span className="absolute -bottom-2 -right-2 inline-flex items-center rounded-full border border-sky-300 bg-[#2563eb] px-2.5 py-0.5 text-[10px] font-black uppercase text-white shadow-sm">
                      {founder.role}
                    </span>
                  </div>

                  {/* Founder Basic Info */}
                  <div className="text-center sm:text-left flex-1">
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                      {founder.name}
                    </h3>
                    <p className="text-xs font-bold text-[#2563eb] uppercase tracking-wider mt-0.5">
                      {founder.title}
                    </p>
                    <div className="mt-3 flex items-center justify-center sm:justify-start gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <Building2 className="h-3.5 w-3.5 text-[#2563eb]" />
                      Codenza • Jaipur, India
                    </div>

                    {/* Social Buttons */}
                    <div className="mt-4 flex items-center justify-center sm:justify-start gap-2">
                      {founder.socials.linkedin && (
                        <a
                          href={founder.socials.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors hover:border-[#2563eb] hover:text-[#2563eb]"
                        >
                          <svg className="h-3.5 w-3.5 fill-[#0077b5]" viewBox="0 0 24 24">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                          </svg>
                          LinkedIn
                        </a>
                      )}
                      {founder.socials.email && (
                        <a
                          href={`mailto:${founder.socials.email}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors hover:border-[#2563eb] hover:text-[#2563eb]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#2563eb]" />
                          Contact
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quote Block */}
                <div className="mt-6 rounded-2xl border border-[#2563eb]/20 bg-blue-500/5 p-4 relative">
                  <Quote className="absolute top-2 right-3 h-6 w-6 text-[#2563eb]/20" />
                  <p className="text-xs sm:text-sm font-medium italic text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;{founder.quote}&rdquo;
                  </p>
                </div>

                {/* Detailed Bio */}
                <p className="mt-4 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                  {founder.bio}
                </p>

                {/* Key Contributions */}
                <div className="mt-5 space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    Core Focus & Leadership:
                  </h4>
                  <ul className="space-y-1.5">
                    {founder.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2563eb] mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Values Section */}
      <section className="mt-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2563eb]/40 bg-[#2563eb]/10 px-3.5 py-1 text-xs font-black uppercase tracking-widest text-[#2563eb]">
            <Target className="h-3.5 w-3.5" />
            Our Guiding Principles
          </div>
          <h2 className="mt-3 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Values That Drive Everything We Build
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COMPANY_VALUES.map((val) => (
            <div
              key={val.title}
              className="group rounded-2xl border border-[#2563eb]/25 bg-white dark:bg-[#161927] p-6 shadow-md transition-all duration-300 hover:border-[#2563eb] hover:-translate-y-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2563eb]/30 bg-gradient-to-br from-cyan-500/20 to-blue-500/10 shadow-inner">
                {iconMap[val.icon] || <Award className="h-6 w-6 text-[#2563eb]" />}
              </div>
              <h3 className="mt-4 text-base font-extrabold text-slate-900 dark:text-white">
                {val.title}
              </h3>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                {val.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Story & Mission Sections */}
      <section className="mt-20 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          Our Vision & Operating Model
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {ABOUT_SECTIONS.map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-[#2563eb]/30 bg-white dark:bg-[#161927] p-6 md:p-8 shadow-md transition-all hover:border-[#2563eb]"
            >
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {section.title}
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities & Guarantees */}
      <section className="mt-20 grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="mb-6 text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Zap className="h-6 w-6 text-[#2563eb]" />
            Platform Capabilities
          </h2>
          <ul className="space-y-3">
            {ABOUT_FEATURES.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-xl border border-[#2563eb]/25 bg-white dark:bg-[#161927] px-4 py-3.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2563eb]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-6 text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#2563eb]" />
            Platform Guarantees*
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {TRUST_BADGES.map((b) => (
              <div
                key={b.title}
                className="rounded-xl border border-[#2563eb]/30 bg-white dark:bg-[#161927] p-4 shadow-sm"
              >
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  {b.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 font-medium">
                  {b.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mt-20 rounded-3xl border border-[#2563eb]/40 bg-gradient-to-r from-[#00c6ff] via-[#2563eb] to-[#7c3aed] p-8 sm:p-12 text-white shadow-2xl text-center relative overflow-hidden">
        <div className="relative z-10 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">
            Ready to Start Your Internship?
          </h2>
          <p className="mt-3 text-xs sm:text-sm font-medium text-cyan-100 leading-relaxed">
            Join thousands of students building live projects, earning verifiable credentials, and unlocking 100% placement support today. Zero payment to start!
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/internships">
              <Button size="lg" className="bg-white text-slate-900 font-black hover:bg-slate-100 shadow-xl text-xs sm:text-sm">
                Explore Domains <ArrowRight className="ml-1.5 h-4 w-4 text-[#2563eb]" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="border-white text-white font-black hover:bg-white/10 text-xs sm:text-sm">
                Register Free (₹0)
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

