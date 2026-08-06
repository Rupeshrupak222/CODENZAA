"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, MapPin, Phone, Clock, MessageCircle } from "lucide-react";
import { CONTACT_REASONS, SITE_CONFIG } from "@/data/site-content";

export default function ContactPage() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success("Request received! We'll reply within 24 hours.");
      setLoading(false);
    }, 800);
  };

  return (
    <PageShell>
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#ff7700]">Contact</p>
      <h1 className="mt-2 text-3xl font-black text-slate-900 dark:text-white md:text-4xl">Get in Touch</h1>
      <p className="mt-4 max-w-2xl text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
        Have questions about enrollment, payments, certificates, or college partnerships? Our team
        at {SITE_CONFIG.name} is here to help. {SITE_CONFIG.responseTime}.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <Card className="rounded-3xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] shadow-xl p-2">
          <CardHeader>
            <CardTitle className="text-slate-900 dark:text-white font-extrabold text-xl">Request a Callback</CardTitle>
            <CardDescription className="text-xs text-slate-500 font-medium">
              Fill the form and we will contact you on email or phone
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">Full Name</label>
                <Input placeholder="Your Name" required className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm h-10" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">Email</label>
                  <Input type="email" placeholder="rupeshrupak609@gmail.com" required className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm h-10" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">Phone</label>
                  <Input type="tel" placeholder="8292244709" required className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm h-10" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">Reason for Contact</label>
                <select className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#14162a] p-2.5 text-xs font-semibold text-slate-800 dark:text-white focus:border-[#ff9900] outline-none">
                  {CONTACT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">Message</label>
                <textarea
                  rows={4}
                  placeholder="How can we help you?"
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-3 text-xs font-medium text-slate-800 dark:text-white placeholder-slate-400 focus:border-[#ff9900] outline-none"
                  required
                />
              </div>
              <Button type="submit" variant="accent" className="w-full font-extrabold h-11 shadow-md" disabled={loading}>
                {loading ? "Sending..." : "Submit Message"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#ff9900]/30 bg-white dark:bg-[#161927] p-6 shadow-md">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Contact Information</h2>
            <ul className="mt-4 space-y-4 text-xs sm:text-sm">
              <li className="flex items-start gap-3 text-slate-700 dark:text-slate-200 font-semibold">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7700]" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Office Location</p>
                  <p className="text-slate-500 font-medium">{SITE_CONFIG.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3 text-slate-700 dark:text-slate-200 font-semibold">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7700]" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Email Us</p>
                  <a href={`mailto:${SITE_CONFIG.email}`} className="text-[#ff7700] hover:underline font-bold">
                    {SITE_CONFIG.email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3 text-slate-700 dark:text-slate-200 font-semibold">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7700]" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Phone / WhatsApp</p>
                  <a href={`tel:${SITE_CONFIG.phone}`} className="text-[#ff7700] hover:underline font-bold">
                    {SITE_CONFIG.phone}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3 text-slate-700 dark:text-slate-200 font-semibold">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7700]" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Working Hours</p>
                  <p className="text-slate-500 font-medium">{SITE_CONFIG.workingHours}</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#ff9900]/30 bg-gradient-to-r from-[#ff9900]/10 to-[#ff7700]/10 p-6">
            <div className="flex items-center gap-3">
              <MessageCircle className="h-6 w-6 text-[#ff7700]" />
              <h3 className="font-bold text-slate-900 dark:text-white">Quick Student Support</h3>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
              Registered students can raise support tickets directly from the student dashboard for faster response.
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
