"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Award, Loader2, ExternalLink, QrCode, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";

interface CertificateRow {
  _id: string;
  title: string;
  verificationId: string;
  issuedAt?: string;
  user?: { name: string; email: string };
}

interface StudentOption {
  _id: string;
  name: string;
  email: string;
}

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState<CertificateRow[]>([]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ userId: "", title: "Full Stack Web Development Certificate of Completion" });

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get("/admin/certificates"),
      api.get("/admin/users?role=student&limit=100"),
    ])
      .then(([certsRes, usersRes]) => {
        if (certsRes.data.success) setCerts(certsRes.data.data || []);
        if (usersRes.data.success) setStudents(usersRes.data.data.users || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const issue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.userId) {
      toast.error("Please select a student user");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/admin/certificates", form);
      if (data.success) {
        toast.success("Certificate generated and issued successfully!");
        setForm({ userId: "", title: "Full Stack Web Development Certificate of Completion" });
        load();
      }
    } catch {
      toast.error("Issue failed — check user ID");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <Award className="h-8 w-8 text-[#2563eb]" />
            Certificate Management
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Issue digital verifiable certificates with unique QR codes and online validation links.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Issue Form */}
        <div className="lg:col-span-5">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#2563eb]" /> Generate Credential
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Select an enrolled student to issue an official Codenza certificate
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <form onSubmit={issue} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="studentSelect" className="text-xs font-extrabold text-slate-800">
                    Select Enrolled Student
                  </Label>
                  <select
                    id="studentSelect"
                    value={form.userId}
                    onChange={(e) => setForm({ ...form, userId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 focus:border-[#2563eb] focus:outline-none"
                    required
                  >
                    <option value="">-- Choose Student Account --</option>
                    {students.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="userIdInput" className="text-xs font-extrabold text-slate-800">
                    Or Enter Student Mongo User ID
                  </Label>
                  <Input
                    id="userIdInput"
                    placeholder="e.g. 65f29d8e123456789"
                    value={form.userId}
                    onChange={(e) => setForm({ ...form, userId: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="certTitle" className="text-xs font-extrabold text-slate-800">
                    Certificate Title & Track
                  </Label>
                  <Input
                    id="certTitle"
                    placeholder="e.g., Full Stack Development Certificate"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-xs gap-2"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Issue Official Certificate"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Issued Certificates List */}
        <div className="lg:col-span-7">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <QrCode className="h-5 w-5 text-[#2563eb]" /> Issued Credentials ({certs.length})
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Live verifiable credentials stored on the platform
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
                </div>
              ) : certs.length === 0 ? (
                <p className="text-center py-12 text-xs font-bold text-slate-500">
                  No certificates issued yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {certs.map((c) => (
                    <li
                      key={c._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-[#2563eb]/30 transition-all"
                    >
                      <div className="space-y-1">
                        <p className="font-extrabold text-slate-900 text-base">{c.title}</p>
                        <p className="text-xs font-semibold text-slate-600">
                          Recipient: <strong className="text-slate-900">{c.user?.name || "Student"}</strong> ({c.user?.email})
                        </p>
                        <p className="text-[11px] font-mono text-slate-500">
                          Verification ID: <span className="text-[#2563eb] font-bold">{c.verificationId}</span>
                        </p>
                      </div>

                      <a
                        href={`/certificates/verify/${c.verificationId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#2563eb]/30 bg-blue-50 px-3.5 py-2 text-xs font-extrabold text-[#2563eb] hover:bg-[#2563eb] hover:text-white transition-all shrink-0 self-start sm:self-auto shadow-2xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Public Verify
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
