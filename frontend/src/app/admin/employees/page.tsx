"use client";

import { useState } from "react";
import { UserCog, Plus, ShieldCheck, Mail, Briefcase } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "active" | "on_leave";
}

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([
    {
      id: "emp_1",
      name: "Rupesh Kumar",
      email: "rupeshrupak609@gmail.com",
      role: "Lead Director / Senior Architect",
      department: "Engineering & Operations",
      status: "active",
    },
    {
      id: "emp_2",
      name: "Codenza Staff Admin",
      email: "admin@codenza.com",
      role: "Platform Administrator",
      department: "Administration",
      status: "active",
    },
  ]);

  const [form, setForm] = useState({ name: "", email: "", role: "", department: "" });
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;

    const newEmp: Employee = {
      id: `emp_${Date.now()}`,
      name: form.name,
      email: form.email,
      role: form.role || "Evaluator / Mentor",
      department: form.department || "Technical Evaluation",
      status: "active",
    };

    setEmployees([newEmp, ...employees]);
    toast.success(`Employee ${form.name} added successfully`);
    setForm({ name: "", email: "", role: "", department: "" });
    setShowAddModal(false);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <UserCog className="h-7 w-7 text-[#2563eb]" />
            Employees & Mentor Directory
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Manage admin staff members, domain evaluators, mentors, and access permissions.
          </p>
        </div>
        <Button onClick={() => setShowAddModal(!showAddModal)} className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl text-xs shrink-0 gap-1.5">
          <Plus className="h-4 w-4" /> Add Team Member
        </Button>
      </div>

      {showAddModal && (
        <Card className="border-[#2563eb]/25 bg-blue-50/40 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-black text-slate-900">New Staff Registration</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <form onSubmit={handleAddEmployee} className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="bg-white text-xs font-semibold rounded-xl border-slate-300"
                required
              />
              <Input
                placeholder="Work Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="bg-white text-xs font-semibold rounded-xl border-slate-300"
                required
              />
              <Input
                placeholder="Designation / Role (e.g. Senior Mentor)"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="bg-white text-xs font-semibold rounded-xl border-slate-300"
              />
              <Input
                placeholder="Department (e.g. Web Development Track)"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="bg-white text-xs font-semibold rounded-xl border-slate-300"
              />
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowAddModal(false)} className="text-xs font-bold rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold text-xs rounded-xl">
                  Save Staff Member
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="border-[#2563eb]/20 shadow-xs">
        <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg font-black text-slate-900">Active Team Directory ({employees.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {employees.map((emp) => (
              <div key={emp.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-extrabold text-slate-900 text-base">{emp.name}</p>
                    <p className="text-xs font-semibold text-slate-500">{emp.email}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-black text-emerald-700">
                    <ShieldCheck className="h-3 w-3" /> Staff Active
                  </span>
                </div>
                <div className="pt-2 text-xs font-semibold text-slate-600 space-y-1">
                  <p className="text-[#2563eb] font-bold">{emp.role}</p>
                  <p className="text-slate-500">{emp.department}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
