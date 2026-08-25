"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Users, Loader2, Shield, Ban, Trash2, Search, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  approvedByAdmin?: boolean;
  isVerified?: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("student");
  const [search, setSearch] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 20;

  const load = () => {
    setLoading(true);
    api
      .get("/admin/users", { params: { role: roleFilter, limit: perPage, page } })
      .then(({ data }) => {
        if (data.success) {
          setUsers(data.data.users || []);
          setTotal(data.data.total || 0);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [roleFilter, page]);

  const verify = async (id: string) => {
    setActionId(id);
    try {
      const { data } = await api.patch(`/admin/users/${id}/verify`);
      if (data.success) {
        toast.success("User verified");
        load();
      }
    } catch {
      toast.error("Verification failed");
    } finally {
      setActionId(null);
    }
  };

  const ban = async (id: string) => {
    setActionId(id);
    try {
      const { data } = await api.patch(`/admin/users/${id}/status`, { status: "suspended" });
      if (data.success) {
        toast.success("User suspended");
        load();
      }
    } catch {
      toast.error("Action failed");
    } finally {
      setActionId(null);
    }
  };

  const unban = async (id: string) => {
    setActionId(id);
    try {
      const { data } = await api.patch(`/admin/users/${id}/status`, { status: "active" });
      if (data.success) {
        toast.success("User activated");
        load();
      }
    } catch {
      toast.error("Action failed");
    } finally {
      setActionId(null);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this user permanently?")) return;
    setActionId(id);
    try {
      const { data } = await api.delete(`/admin/users/${id}`);
      if (data.success) {
        toast.success("User deleted");
        load();
      }
    } catch {
      toast.error("Delete failed");
    } finally {
      setActionId(null);
    }
  };

  const approve = async (id: string) => {
    setActionId(id);
    try {
      const { data } = await api.patch(`/admin/users/${id}/approve`, {});
      if (data.success) {
        toast.success("Student approved");
        load();
      }
    } catch {
      toast.error("Approval failed");
    } finally {
      setActionId(null);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <Users className="h-8 w-8 text-[#2563eb]" />
            User Management
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            View, approve, verify, and manage permissions for all registered platform accounts.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Role Tabs */}
        <div className="flex gap-2">
          {["student", "company", "admin"].map((r) => (
            <Button
              key={r}
              size="sm"
              variant={roleFilter === r ? "default" : "outline"}
              onClick={() => setRoleFilter(r)}
              className={
                roleFilter === r
                  ? "bg-[#2563eb] text-white font-bold capitalize"
                  : "border-slate-300 text-slate-700 font-bold capitalize hover:bg-slate-100"
              }
            >
              {r}s
            </Button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl border-slate-300 bg-white text-xs font-semibold focus:border-[#2563eb]"
          />
        </div>
      </div>

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg font-black text-slate-900">
            {roleFilter.toUpperCase()} Accounts ({filteredUsers.length})
          </CardTitle>
          <CardDescription className="text-xs font-bold text-slate-500">
            Showing all accounts matching selected role and search criteria
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <p className="text-center py-12 text-xs font-bold text-slate-500">No users found.</p>
          ) : (
            <ul className="space-y-3">
              {filteredUsers.map((u) => (
                <li
                  key={u._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-[#2563eb]/30 transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-slate-900 text-sm sm:text-base">{u.name}</p>
                      {u.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-black text-emerald-700">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-semibold">{u.email}</p>
                    <div className="flex items-center gap-2 text-xs font-extrabold">
                      <span className="capitalize text-[#2563eb]">{u.role}</span>
                      <span className="text-slate-300">•</span>
                      <span
                        className={
                          u.status === "suspended"
                            ? "text-red-600 capitalize"
                            : "text-emerald-600 capitalize"
                        }
                      >
                        {u.status}
                      </span>
                      {u.approvedByAdmin && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="text-blue-600">Approved</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!u.isVerified && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionId === u._id}
                        onClick={() => verify(u._id)}
                        className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-bold gap-1"
                      >
                        <Shield className="h-3.5 w-3.5" /> Verify
                      </Button>
                    )}

                    {u.role === "student" && !u.approvedByAdmin && (
                      <Button
                        size="sm"
                        disabled={actionId === u._id}
                        onClick={() => approve(u._id)}
                        className="bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-bold"
                      >
                        Approve
                      </Button>
                    )}

                    {u.status === "suspended" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionId === u._id}
                        onClick={() => unban(u._id)}
                        className="border-blue-300 text-blue-700 hover:bg-blue-50 text-xs font-bold"
                      >
                        Unban
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionId === u._id}
                        onClick={() => ban(u._id)}
                        className="border-amber-300 text-amber-700 hover:bg-amber-50 text-xs font-bold gap-1"
                      >
                        <Ban className="h-3.5 w-3.5" /> Suspend
                      </Button>
                    )}

                    {u.role !== "admin" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionId === u._id}
                        onClick={() => remove(u._id)}
                        className="border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {total > perPage && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs font-semibold text-slate-500">
            Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total}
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
              disabled={page * perPage >= total}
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
