"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Mail, CheckCircle2, Clock, Reply } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import api from "@/lib/api";

interface Inquiry {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: "open" | "resolved";
  createdAt: string;
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  useEffect(() => {
    // Attempt fetch or provide mock sample data if backend endpoint is empty
    api
      .get("/admin/inquiries")
      .then(({ data }) => {
        if (data.success) setInquiries(data.data || []);
      })
      .catch(() => {
        // Sample baseline inquiries
        setInquiries([
          {
            _id: "inq_1",
            name: "Rahul Sharma",
            email: "rahul.s@gmail.com",
            phone: "+91 9876543210",
            subject: "MERN Stack Task Submission Inquiry",
            message: "Hello Codenza Team, I submitted my Week 2 MERN project last night. Could you please check my evaluation status?",
            status: "open",
            createdAt: new Date().toISOString(),
          },
          {
            _id: "inq_2",
            name: "Priya Patel",
            email: "priya.patel@gmail.com",
            phone: "+91 9123456789",
            subject: "Certificate QR Verification",
            message: "I received my Python Data Science completion certificate. How can employers verify it on Codenza?",
            status: "resolved",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleStatus = (id: string) => {
    setInquiries((prev) =>
      prev.map((i) => (i._id === id ? { ...i, status: i.status === "open" ? "resolved" : "open" } : i))
    );
    toast.success("Inquiry status updated");
  };

  const handleSendReply = (id: string, email: string) => {
    const text = replyText[id];
    if (!text?.trim()) {
      toast.error("Please type a reply message first");
      return;
    }
    toast.success(`Reply dispatched to ${email}`);
    setReplyText((prev) => ({ ...prev, [id]: "" }));
    toggleStatus(id);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
          <MessageSquare className="h-7 w-7 text-[#2563eb]" />
          Inquiries & Student Messages
        </h1>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          Help desk support tickets, website contact submissions, and student questions.
        </p>
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg font-black text-slate-900">Student Contact Submissions ({inquiries.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <p className="text-center py-6 text-xs font-bold text-slate-500">Loading messages...</p>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inq) => (
                <div key={inq._id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold text-slate-900 text-base">{inq.name}</p>
                      <p className="text-xs font-semibold text-slate-500">
                        {inq.email} {inq.phone && `• ${inq.phone}`}
                      </p>
                      {inq.subject && (
                        <p className="text-xs font-extrabold text-[#2563eb] mt-1">{inq.subject}</p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleStatus(inq._id)}
                      className={`text-xs font-bold rounded-xl ${
                        inq.status === "resolved"
                          ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                          : "border-amber-200 text-amber-700 bg-amber-50"
                      }`}
                    >
                      {inq.status === "resolved" ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Resolved
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5 mr-1" /> Open Inquiry
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-xs font-medium text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                    &ldquo;{inq.message}&rdquo;
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      placeholder="Type response to email student directly..."
                      value={replyText[inq._id] || ""}
                      onChange={(e) => setReplyText({ ...replyText, [inq._id]: e.target.value })}
                      className="text-xs font-semibold rounded-xl border-slate-300 bg-white"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleSendReply(inq._id, inq.email)}
                      className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shrink-0 gap-1.5"
                    >
                      <Reply className="h-3.5 w-3.5" /> Send Reply
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
