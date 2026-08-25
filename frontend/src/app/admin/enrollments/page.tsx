"use client";

import { useEffect, useState } from "react";
import { UserCheck, Search, Download, Filter } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import api from "@/lib/api";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";

interface UserEnrollment {
  _id: string;
  name: string;
  email: string;
  internshipDomain?: string;
  selectedDomain?: string;
  approvedByAdmin?: boolean;
  createdAt: string;
}

export default function AdminEnrollmentsPage() {
  const [users, setUsers] = useState<UserEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDomainFilter, setSelectedDomainFilter] = useState("all");

  useEffect(() => {
    api
      .get("/admin/users")
      .then(({ data }) => {
        if (data.success) setUsers(data.data || []);
      })
      .catch(() => toast.error("Failed to load student enrollments"))
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter((u) => {
    const domain = u.internshipDomain || u.selectedDomain || "unassigned";
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      domain.toLowerCase().includes(search.toLowerCase());
    const matchesDomain =
      selectedDomainFilter === "all" || domain.toLowerCase() === selectedDomainFilter.toLowerCase();
    return matchesSearch && matchesDomain;
  });

  // Pagination
  const [page, setPage] = useState(1);
  const perPage = 15;
  const totalPages = Math.ceil(filteredUsers.length / perPage);
  const paginatedUsers = filteredUsers.slice((page - 1) * perPage, page * perPage);

  const exportCSV = () => {
    const headers = ["Name,Email,Domain,Approved,Signup Date"];
    const rows = filteredUsers.map((u) =>
      `"${u.name}","${u.email}","${u.internshipDomain || u.selectedDomain || "N/A"}",${u.approvedByAdmin ? "Yes" : "No"},"${new Date(u.createdAt).toLocaleDateString()}"`
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `enrollments_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Enrollments exported to CSV");
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <UserCheck className="h-7 w-7 text-[#2563eb]" />
            Student Enrollments
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Track and manage domain registrations, course tracks, and verified student profiles.
          </p>
        </div>
        <Button onClick={exportCSV} className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl text-xs shrink-0 gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Filter enrollments by name, email, or domain..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 text-xs font-semibold rounded-xl border-slate-300 bg-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500 shrink-0" />
              <select
                value={selectedDomainFilter}
                onChange={(e) => setSelectedDomainFilter(e.target.value)}
                className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 focus:border-[#2563eb]"
              >
                <option value="all">All Domains ({users.length})</option>
                {INTERNSHIP_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <p className="p-8 text-center text-xs font-bold text-slate-500">Loading enrollments...</p>
          ) : filteredUsers.length === 0 ? (
            <p className="p-8 text-center text-xs font-bold text-slate-500">No student enrollments found matching criteria.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-extrabold">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Domain Track</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Enrolled Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                {paginatedUsers.map((u) => {
                  const domainId = u.internshipDomain || u.selectedDomain;
                  const domainObj = INTERNSHIP_DOMAINS.find((d) => d.id === domainId);
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-4">
                        <p className="font-extrabold text-slate-900 text-sm">{u.name}</p>
                        <p className="text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-black text-[#2563eb]">
                          {domainObj?.title || domainId || "Not Selected"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {u.approvedByAdmin ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[11px] font-black">
                            Approved ✓
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full text-[11px] font-black">
                            Pending Review
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">
                        {new Date(u.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs font-semibold text-slate-500">
            Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, filteredUsers.length)} of {filteredUsers.length}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="text-xs font-bold h-8 rounded-lg"
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="text-xs font-bold h-8 rounded-lg"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
