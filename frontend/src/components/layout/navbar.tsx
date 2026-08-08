"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, BookOpen, GraduationCap, Briefcase, Globe, Mail } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

// Top Header Bar Quick Nav
const topHeaderNav = [
  { href: "/courses", label: "All Courses", icon: BookOpen },
  { href: "/onlineDegreePrograms", label: "Online & Distance Programs", icon: GraduationCap },
  { href: "/placement-career", label: "Career & Placement", icon: Briefcase },
  { href: "/international-services", label: "International Services", icon: Globe },
  { href: "/contact", label: "Contact", icon: Mail },
];

// Main Category Dropdowns for Second Row & Mobile Drawer
const courseCategories = [
  {
    title: "Digital Marketing",
    items: [
      { label: "Digital Marketing with AI", href: "/courses?category=Digital+Marketing" },
      { label: "Performance Marketing", href: "/courses?category=Digital+Marketing" },
    ],
  },
  {
    title: "Web Development",
    items: [
      { label: "Full Stack Development with MERN", href: "/courses?category=Web+Development" },
      { label: "Full Stack Development with PHP", href: "/courses?category=Web+Development" },
      { label: "Frontend Development", href: "/courses?category=Web+Development" },
      { label: "Backend Development with Gen AI", href: "/courses?category=Web+Development" },
      { label: "QA Testing (Manual & Auto)", href: "/courses?category=Web+Development" },
      { label: "React.js Complete Guide", href: "/courses?category=Web+Development" },
    ],
  },
  {
    title: "Data Science",
    items: [
      { label: "Data Science Pro", href: "/courses?category=Data+Science" },
      { label: "AI / ML Master Track", href: "/courses?category=Data+Science" },
    ],
  },
  {
    title: "Data Analytics",
    items: [
      { label: "Data Analytics Pro", href: "/courses?category=Data+Analytics" },
      { label: "Business Analytics", href: "/courses?category=Data+Analytics" },
      { label: "Advance Excel", href: "/courses?category=Data+Analytics" },
      { label: "Power BI Mastery", href: "/courses?category=Data+Analytics" },
      { label: "SQL Mastery", href: "/courses?category=Data+Analytics" },
    ],
  },
  {
    title: "Programming",
    items: [
      { label: "C Language", href: "/courses?category=Programming" },
      { label: "C++ Language", href: "/courses?category=Programming" },
      { label: "Java Language", href: "/courses?category=Programming" },
      { label: "JavaScript ES6+", href: "/courses?category=Programming" },
      { label: "Python Language", href: "/courses?category=Programming" },
    ],
  },
  {
    title: "DSA",
    items: [
      { label: "DSA with C", href: "/courses?category=DSA" },
      { label: "DSA with C++", href: "/courses?category=DSA" },
      { label: "DSA with Java", href: "/courses?category=DSA" },
      { label: "DSA with JavaScript", href: "/courses?category=DSA" },
      { label: "DSA with Python", href: "/courses?category=DSA" },
      { label: "Data Structure Core", href: "/courses?category=DSA" },
    ],
  },
  {
    title: "Diploma Programs",
    items: [
      { label: "Diploma in Software Engineering", href: "/courses?category=Diploma+Programs" },
      { label: "Diploma in Data Science", href: "/courses?category=Diploma+Programs" },
      { label: "Diploma in Digital Marketing with AI", href: "/courses?category=Diploma+Programs" },
      { label: "Diploma in Cloud & Cyber Security", href: "/courses?category=Diploma+Programs" },
      { label: "Diploma in Ethical Hacking", href: "/courses?category=Diploma+Programs" },
      { label: "Diploma in Computer Network & AI", href: "/courses?category=Diploma+Programs" },
    ],
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const desktopProfileRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuthStore();

  const submitTaskHref = user ? "/submit-task" : "/login?redirect=%2Fsubmit-task";

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setProfileOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile sidebar drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!profileOpen) return;
    const close = () => setProfileOpen(false);
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (desktopProfileRef.current && !desktopProfileRef.current.contains(target)) close();
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [profileOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-[#ffffff] border-b border-[#2563eb]/20 text-slate-800 shadow-md">
      {/* ================= FIRST ROW (BRAND + QUICK SERVICES + AUTH) ================= */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-5 md:px-6 lg:px-8 gap-3">
        {/* Brand & Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-700 lg:hidden shrink-0 h-9 w-9 hover:bg-[#2563eb]/10 hover:text-[#2563eb]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <BrandLogo size={36} className="shrink-0" />
        </div>

        {/* Top Header Quick Services (Desktop) */}
        <div className="hidden lg:flex items-center gap-1.5 xl:gap-3 shrink-0">
          {topHeaderNav.map((nav) => {
            const Icon = nav.icon;
            return (
              <Link
                key={nav.href}
                href={nav.href}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-bold transition-colors",
                  isActive(nav.href)
                    ? "bg-[#2563eb]/15 text-[#2563eb]"
                    : "text-slate-700 hover:text-[#2563eb] hover:bg-[#2563eb]/10"
                )}
              >
                <Icon className="h-4 w-4 text-[#2563eb]" />
                <span>{nav.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Side: Submit Task + Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href={submitTaskHref}
            className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-full border border-[#2563eb]/40 bg-gradient-to-r from-[#00c6ff]/15 to-[#2563eb]/15 text-xs sm:text-sm font-bold text-[#2563eb] hover:bg-[#2563eb] hover:text-white transition shadow-sm"
          >
            Submit Task
          </Link>

          {user ? (
            <div ref={desktopProfileRef} className="relative shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="w-9 h-9 rounded-full border border-[#2563eb]/30 bg-[#2563eb]/10 text-[#2563eb] font-bold"
                onClick={() => setProfileOpen((o) => !o)}
                aria-label="Account menu"
              >
                <span className="text-xs font-bold">{(user?.name?.trim()?.[0] || "U").toUpperCase()}</span>
              </Button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    role="menu"
                    className="absolute right-0 top-[calc(100%+0.5rem)] z-[1000] min-w-[180px] rounded-2xl border border-[#2563eb]/25 bg-[#ffffff] p-1.5 shadow-xl text-slate-800"
                  >
                    <Link
                      href="/dashboard"
                      className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-[#2563eb]/10 hover:text-[#2563eb]"
                      onClick={() => setProfileOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      className="mt-1 block w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-[#2563eb]/10 hover:text-[#2563eb]"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                    >
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-slate-700 hover:text-[#2563eb] h-9 px-3 text-xs sm:text-sm font-bold hover:bg-[#2563eb]/10">
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="accent" size="sm" className="h-9 px-3 text-xs sm:text-sm font-bold shadow-md">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ================= SECOND ROW (CATEGORY NAVIGATION - DESKTOP ONLY) ================= */}
      <div className="hidden lg:block border-t border-[#2563eb]/15 bg-[#f8fafc] py-2">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-5 xl:gap-8 px-4 flex-wrap text-sm font-bold">
          <Link href="/" className="text-slate-700 hover:text-[#2563eb] transition-colors py-1">
            Home
          </Link>
          <Link href="/about" className="text-slate-700 hover:text-[#2563eb] transition-colors py-1">
            About
          </Link>

          {courseCategories.map((cat) => (
            <div
              key={cat.title}
              className="relative group"
              onMouseEnter={() => setActiveDropdown(cat.title)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="flex items-center gap-1 text-slate-700 hover:text-[#2563eb] transition-colors py-1">
                <span>{cat.title}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400 group-hover:rotate-180 transition-transform" />
              </button>

              <AnimatePresence>
                {activeDropdown === cat.title && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-1 min-w-[240px] bg-[#ffffff] border border-[#2563eb]/25 rounded-xl shadow-2xl p-2 z-50"
                  >
                    {cat.items.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="block rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:bg-[#2563eb]/10 hover:text-[#2563eb] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* ================= MOBILE SIDEBAR DRAWER & BACKDROP ================= */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Sidebar Drawer from Left */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-[70] flex w-[300px] max-w-[85vw] flex-col border-r border-[#2563eb]/25 bg-[#ffffff] text-slate-800 shadow-2xl lg:hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
                <BrandLogo size={34} />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full border border-[#2563eb]/30 bg-[#2563eb]/10 text-[#2563eb]"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Mobile Menu Content */}
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {/* Top Links */}
                <div className="space-y-1">
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#2563eb]">
                    Quick Navigation
                  </p>
                  <Link href="/" className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#2563eb]/10 hover:text-[#2563eb]" onClick={() => setMobileOpen(false)}>
                    Home
                  </Link>
                  <Link href="/about" className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#2563eb]/10 hover:text-[#2563eb]" onClick={() => setMobileOpen(false)}>
                    About Us
                  </Link>
                  {topHeaderNav.map((nav) => (
                    <Link
                      key={nav.href}
                      href={nav.href}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#2563eb]/10 hover:text-[#2563eb]"
                      onClick={() => setMobileOpen(false)}
                    >
                      {nav.label}
                    </Link>
                  ))}
                  <Link
                    href={submitTaskHref}
                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#2563eb] bg-[#2563eb]/10 hover:bg-[#2563eb]/20"
                    onClick={() => setMobileOpen(false)}
                  >
                    Submit Task
                  </Link>
                </div>

                <div className="border-t border-slate-200 pt-3 space-y-2">
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#2563eb]">
                    Course Categories
                  </p>

                  {courseCategories.map((cat) => (
                    <div key={cat.title} className="rounded-xl border border-[#2563eb]/20 bg-[#f8fafc] overflow-hidden">
                      <button
                        className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:text-[#2563eb]"
                        onClick={() => setExpandedMobileCat(expandedMobileCat === cat.title ? null : cat.title)}
                      >
                        <span>{cat.title}</span>
                        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", expandedMobileCat === cat.title && "rotate-180")} />
                      </button>

                      {expandedMobileCat === cat.title && (
                        <div className="px-3 pb-2 pt-1 space-y-1 bg-[#ffffff] border-t border-[#2563eb]/15">
                          {cat.items.map((item) => (
                            <Link
                              key={item.label}
                              href={item.href}
                              className="block py-1.5 px-2 text-xs font-semibold text-slate-600 hover:text-[#2563eb]"
                              onClick={() => setMobileOpen(false)}
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Auth Actions */}
              {!user && (
                <div className="border-t border-slate-200 p-4 flex gap-2">
                  <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full text-slate-700 border-[#2563eb]/30 h-10 text-xs font-bold">
                      Login
                    </Button>
                  </Link>
                  <Link href="/signup" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="accent" className="w-full h-10 text-xs font-bold">
                      Sign Up
                    </Button>
                  </Link>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
