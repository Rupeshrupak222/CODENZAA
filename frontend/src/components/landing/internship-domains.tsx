"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";

export function InternshipDomains({ limit }: { limit?: number }) {
  const domains = limit ? INTERNSHIP_DOMAINS.slice(0, limit) : INTERNSHIP_DOMAINS;
  const { user, token, updateUser } = useAuthStore();
  const router = useRouter();

  const handleEnroll = async (domainId: string) => {
    if (!token || !user) {
      // Not logged in — go to signup with domain pre-selected
      router.push(`/signup?domain=${domainId}`);
      return;
    }

    // Already logged in — update the user's domain directly
    try {
      const { data } = await api.patch("/users/profile", {
        internshipDomain: domainId,
        selectedDomain: domainId,
      });
      if (data.success) {
        updateUser({ internshipDomain: domainId, selectedDomain: domainId });
        toast.success("Domain enrolled successfully!");
        router.push("/dashboard");
      }
    } catch {
      toast.error("Failed to enroll. Please try again.");
    }
  };

  return (
    <section id="domains" className="px-4 py-20 bg-[#ffffff] pai-page-bg">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col items-center justify-between gap-4 md:flex-row md:text-left">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-[#2563eb]">
              SkillBridge Catalog
            </span>
            <h2 className="text-3xl font-black text-slate-900 md:text-4xl mt-1">Choose Your Domain</h2>
            <p className="mt-2 text-sm text-slate-700 font-bold">
              {INTERNSHIP_DOMAINS.length} cutting-edge tracks — live projects & verified certificates
            </p>
          </div>
          <Link href="/domains">
            <Button variant="outline" className="border-[#2563eb]/40 text-[#2563eb] hover:bg-[#2563eb] hover:text-white font-bold text-xs">
              View All Domains
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {domains.map((domain, i) => (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 8) * 0.04 }}
            >
              <Card className="group h-full rounded-2xl border border-[#2563eb]/25 bg-white hover:border-[#2563eb] shadow-md transition-all">
                <CardContent className="flex h-full flex-col pt-5 pb-5">
                  {domain.badge && (
                    <span className="mb-2 w-fit rounded-full bg-[#2563eb]/15 border border-[#2563eb]/25 px-2.5 py-0.5 text-[10px] font-black text-[#2563eb]">
                      {domain.badge}
                    </span>
                  )}
                  <h3 className="font-black leading-snug text-slate-900 text-base">{domain.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 font-bold">{domain.description}</p>
                  <p className="mt-2 text-[10px] font-black uppercase tracking-wide text-[#2563eb]">
                    {domain.duration} · {domain.mode}
                  </p>
                  <ul className="mt-3 flex-1 space-y-1 text-xs text-slate-700 font-semibold">
                    {domain.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-1.5">
                        <span className="text-[#2563eb] font-black">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="accent"
                    size="sm"
                    className="w-full font-black text-xs h-9 shadow-sm mt-4"
                    onClick={() => handleEnroll(domain.id)}
                  >
                    {user && token ? "Enroll Now" : "Apply Now"} <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
