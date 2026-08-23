"use client";

import { useEffect, useState } from "react";
import { Phone, Search, Download, Mail, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import api from "@/lib/api";

interface ContactEntry {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  college?: string;
  role: string;
  createdAt: string;
}

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState<ContactEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("/admin/users")
      .then(({ data }) => {
        if (data.success) setContacts(data.data || []);
      })
      .catch(() => toast.error("Failed to load contacts"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  const exportContacts = () => {
    const headers = ["Name,Email,Phone,Role,Registered"];
    const rows = filtered.map(
      (c) => `"${c.name}","${c.email}","${c.phone || "N/A"}","${c.role}","${new Date(c.createdAt).toLocaleDateString()}"`
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `contacts_directory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Contacts directory exported to CSV");
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <Phone className="h-7 w-7 text-[#2563eb]" />
            Contacts Directory
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Central database of all student leads, registered applicants, and recruiters.
          </p>
        </div>
        <Button onClick={exportContacts} className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl text-xs shrink-0 gap-2">
          <Download className="h-4 w-4" /> Export Contacts
        </Button>
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search by name, email, or phone number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-xs font-semibold rounded-xl border-slate-300 bg-white"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <p className="p-8 text-center text-xs font-bold text-slate-500">Loading contacts directory...</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-extrabold">
                <tr>
                  <th className="px-6 py-3.5">Name</th>
                  <th className="px-6 py-3.5">Email</th>
                  <th className="px-6 py-3.5">Phone</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                {filtered.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4 font-extrabold text-slate-900">{c.name}</td>
                    <td className="px-6 py-4 text-slate-600">{c.email}</td>
                    <td className="px-6 py-4 text-slate-600">{c.phone || "—"}</td>
                    <td className="px-6 py-4">
                      <span className="capitalize rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-black text-[#2563eb]">
                        {c.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <a href={`mailto:${c.email}`}>
                        <Button size="sm" variant="ghost" className="h-8 text-xs font-bold text-[#2563eb]">
                          <Mail className="h-3.5 w-3.5 mr-1" /> Email
                        </Button>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
