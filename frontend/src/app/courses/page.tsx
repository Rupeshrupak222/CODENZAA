"use client";

import { useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import { useAuthStore } from "@/store/auth-store";

const categories = [
  "All Courses",
  "Web Development",
  "Data Science",
  "Data Analytics",
  "Digital Marketing",
  "Programming",
  "DSA",
  "Diploma Programs",
];

function CoursesContent() {
  const searchParams = useSearchParams();
  const { user, token } = useAuthStore();
  const initialCategory = searchParams.get("category") || "All Courses";
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const filteredDomains = INTERNSHIP_DOMAINS.filter((d) => {
    if (selectedCategory === "All Courses") return true;
    return d.category.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  return (
    <div className="min-h-screen pai-page-bg text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-20 px-4">
        <div className="mx-auto max-w-7xl">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#ff9900]/30 bg-[#ff9900]/10 text-xs font-black text-[#ff7700] mb-3 shadow-sm">
              <BookOpen className="h-4 w-4 text-[#ff9900]" /> Codenza Certified Courses
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900">
              Explore Our Comprehensive <span className="text-[#ff7700]">Tech & Diploma Catalog</span>
            </h1>
            <p className="mt-3 text-sm text-slate-700 font-bold">
              Industry-aligned practical training tracks designed to get you hired at top companies.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center justify-center gap-2 flex-wrap mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-black transition-all shadow-sm ${selectedCategory === cat
                    ? "bg-[#ff9900] text-white shadow-md"
                    : "bg-[#ffffff] text-slate-800 border border-[#ff9900]/25 hover:border-[#ff9900] hover:text-[#ff7700]"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Courses Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDomains.map((domain) => (
              <div
                key={domain.id}
                className="rounded-2xl border border-[#ff9900]/30 bg-[#ffffff] p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#ff7700] bg-[#ff9900]/10 border border-[#ff9900]/20 px-2.5 py-1 rounded-md">
                      {domain.category}
                    </span>
                    <span className="text-xs font-bold text-slate-600">{domain.duration}</span>
                  </div>

                  <h3 className="text-lg font-black text-slate-900 group-hover:text-[#ff7700] transition-colors">
                    {domain.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-700 font-semibold line-clamp-2">
                    {domain.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5">
                    {(domain.highlights || []).slice(0, 3).map((highlight) => (
                      <div key={highlight} className="flex items-center gap-2 text-xs text-slate-800 font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#ff7700] shrink-0" />
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Registration</span>
                    <span className="text-sm font-black text-emerald-600">Free Access</span>
                  </div>

                  <Link href={`/courses/${domain.id}`}>
                    <Button size="sm" variant="accent" className="font-extrabold text-xs h-9 shadow-sm">
                      {user && token ? "Enroll Now" : "View Details"} <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CoursesContent />
    </Suspense>
  );
}
