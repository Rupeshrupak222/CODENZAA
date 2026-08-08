"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Pencil, ListTodo } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import api from "@/lib/api";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";

interface DomainTaskRow {
  _id: string;
  domainId: string;
  weekNumber: string;
  title: string;
  description: string;
  dueDate?: string;
  feeAmount?: number;
  sortOrder: number;
  isActive: boolean;
}

const emptyForm = {
  domainId: INTERNSHIP_DOMAINS[0]?.id || "",
  weekNumber: "",
  title: "",
  description: "",
  dueDate: "",
  feeAmount: "",
  sortOrder: "0",
};

export default function AdminDomainTasksPage() {
  const { user, token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<DomainTaskRow[]>([]);
  const [filterDomain, setFilterDomain] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/admin/domain-tasks", {
        params: filterDomain ? { domainId: filterDomain } : {},
      })
      .then(({ data }) => {
        if (data.success) setTasks(data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    load();
  }, [token, user, filterDomain]);

  const domainTitle = (id: string) =>
    INTERNSHIP_DOMAINS.find((d) => d.id === id)?.title || id;

  const resetForm = () => {
    setForm({ ...emptyForm, domainId: filterDomain || emptyForm.domainId });
    setEditingId(null);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.weekNumber.trim() || !form.title.trim()) {
      toast.error("Week and title are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        domainId: form.domainId,
        weekNumber: form.weekNumber,
        title: form.title,
        description: form.description,
        dueDate: form.dueDate || undefined,
        feeAmount: form.feeAmount ? Number(form.feeAmount) : undefined,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: true,
      };
      if (editingId) {
        await api.put(`/admin/domain-tasks/${editingId}`, payload);
        toast.success("Task updated");
      } else {
        await api.post("/admin/domain-tasks", payload);
        toast.success("Task assigned to domain");
      }
      resetForm();
      load();
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (t: DomainTaskRow) => {
    setEditingId(t._id);
    setForm({
      domainId: t.domainId,
      weekNumber: t.weekNumber,
      title: t.title,
      description: t.description || "",
      dueDate: t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : "",
      feeAmount: t.feeAmount != null ? String(t.feeAmount) : "",
      sortOrder: String(t.sortOrder),
    });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this domain task?")) return;
    try {
      await api.delete(`/admin/domain-tasks/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  const formatDue = (d?: string) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—";

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <ListTodo className="h-8 w-8 text-[#2563eb]" />
            Domain Task Assignment
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Configure weekly tasks and assignments per internship track for students.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form Column */}
        <div className="lg:col-span-5">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#2563eb]" />
                {editingId ? "Edit Domain Task" : "Assign Task to Domain"}
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Specify track, week, title, and instructions
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={save} className="space-y-3.5">
                <select
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 focus:border-[#2563eb] focus:outline-none"
                  value={form.domainId}
                  onChange={(e) => setForm({ ...form, domainId: e.target.value })}
                >
                  {INTERNSHIP_DOMAINS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </select>

                <Input
                  placeholder="Week (e.g. Week 1)"
                  value={form.weekNumber}
                  onChange={(e) => setForm({ ...form, weekNumber: e.target.value })}
                  className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                />

                <Input
                  placeholder="Task title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                />

                <textarea
                  className="min-h-[90px] w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-medium focus:border-[#2563eb] focus:outline-none"
                  placeholder="Task description & instructions..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />

                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                  />
                  <Input
                    type="number"
                    placeholder="Fee ₹ (optional)"
                    value={form.feeAmount}
                    onChange={(e) => setForm({ ...form, feeAmount: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                  />
                </div>

                <Input
                  type="number"
                  placeholder="Sort order (0, 1, 2...)"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                  className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                />

                <div className="flex gap-2 pt-2">
                  <Button
                    type="submit"
                    className="flex-1 bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-10 rounded-xl"
                    disabled={saving}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? "Update Task" : "Assign Task"}
                  </Button>
                  {editingId && (
                    <Button type="button" variant="outline" onClick={resetForm} className="border-slate-300 font-bold h-10 rounded-xl">
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* List Column */}
        <div className="lg:col-span-7 space-y-4">
          {/* Domain Filter */}
          <div className="flex items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-xs font-extrabold uppercase text-slate-700">Filter by Track:</span>
            <select
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 focus:border-[#2563eb] focus:outline-none"
              value={filterDomain}
              onChange={(e) => setFilterDomain(e.target.value)}
            >
              <option value="">All Internship Tracks</option>
              {INTERNSHIP_DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>

          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900">
                Assigned Tasks ({tasks.length})
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Tasks visible to students enrolled in their selected domain
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
                </div>
              ) : tasks.length === 0 ? (
                <p className="text-center py-12 text-xs font-bold text-slate-500">
                  No tasks assigned yet. Use the form to publish tasks.
                </p>
              ) : (
                <div className="space-y-3">
                  {tasks.map((t) => (
                    <div
                      key={t._id}
                      className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-[#2563eb]/30 transition-all"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-black text-[#2563eb]">
                            {domainTitle(t.domainId)}
                          </span>
                          <span className="text-xs font-black text-slate-700">{t.weekNumber}</span>
                        </div>

                        <p className="font-extrabold text-slate-900 text-base pt-0.5">{t.title}</p>
                        {t.description && (
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">{t.description}</p>
                        )}
                        <p className="text-[11px] font-semibold text-slate-500 pt-1">
                          Due Date: <strong className="text-slate-800">{formatDue(t.dueDate)}</strong>
                          {t.feeAmount != null && t.feeAmount > 0 && (
                            <> • Fee: <strong className="text-[#2563eb]">₹{t.feeAmount}</strong></>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(t)}
                          className="border-slate-300 text-slate-700 hover:bg-slate-100 font-bold h-8 text-xs gap-1"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => remove(t._id)}
                          className="border-red-200 text-red-600 hover:bg-red-50 font-bold h-8 text-xs gap-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
