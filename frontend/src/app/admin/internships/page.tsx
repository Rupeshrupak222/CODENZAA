"use client";

import { useEffect, useState } from "react";
import { Trash2, Loader2, Plus, Briefcase, Building2, MapPin, DollarSign, Clock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";

interface Internship {
  _id: string;
  title: string;
  company: string;
  domain: string;
  location: string;
  duration: string;
  stipend: number | string;
  description: string;
  requirements: string[];
}

export default function AdminInternshipsPage() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    company: "Codenza",
    domain: "Web Development",
    location: "Jaipur, Rajasthan (Remote)",
    duration: "2 Months",
    stipend: "0",
    description: "",
    requirements: "",
  });

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const { data } = await api.get("/internships");
      if (data.success) setInternships(data.data || []);
    } catch (error) {
      console.error("Error fetching internships:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const requirementsArray = formData.requirements
        .split(",")
        .map((req) => req.trim())
        .filter((req) => req);

      const numericStipend = parseInt(formData.stipend, 10) || 0;

      const { data } = await api.post("/internships", {
        ...formData,
        stipend: numericStipend,
        requirements: requirementsArray,
      });

      if (data.success) {
        toast.success("Internship added successfully!");
        setFormData({
          title: "",
          company: "Codenza",
          domain: "Web Development",
          location: "Jaipur, Rajasthan (Remote)",
          duration: "2 Months",
          stipend: "0",
          description: "",
          requirements: "",
        });
        fetchInternships();
      }
    } catch (error) {
      toast.error("Failed to add internship");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const removeInternship = async (id: string) => {
    if (!confirm("Are you sure you want to remove this internship?")) return;

    setDeletingId(id);
    try {
      const { data } = await api.delete(`/internships/${id}`);
      if (data.success) {
        toast.success("Internship removed successfully!");
        fetchInternships();
      }
    } catch (error) {
      toast.error("Failed to remove internship");
      console.error(error);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <Briefcase className="h-8 w-8 text-[#2563eb]" />
            Internships Management
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Create, update, and manage domain tracks and student internship postings.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Add Internship Form */}
        <div className="lg:col-span-6">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#2563eb]" /> Post New Internship Track
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Fill in details to publish a new domain program for student applicants
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <form onSubmit={addInternship} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title" className="text-xs font-extrabold text-slate-800">
                    Track Title
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="e.g., Full Stack Web Development Internship"
                    value={formData.title}
                    onChange={handleChange}
                    className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="company" className="text-xs font-extrabold text-slate-800">
                      Company Name
                    </Label>
                    <Input
                      id="company"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="domain" className="text-xs font-extrabold text-slate-800">
                      Domain
                    </Label>
                    <select
                      id="domain"
                      name="domain"
                      value={formData.domain}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-sm font-semibold text-slate-900 focus:border-[#2563eb] focus:outline-none"
                    >
                      <option value="Web Development">Web Development</option>
                      <option value="AI & Data Science">AI & Data Science</option>
                      <option value="Mobile App Development">Mobile App Development</option>
                      <option value="Cyber Security">Cyber Security</option>
                      <option value="Cloud & DevOps">Cloud & DevOps</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="location" className="text-xs font-extrabold text-slate-800">
                      Location
                    </Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="duration" className="text-xs font-extrabold text-slate-800">
                      Duration
                    </Label>
                    <Input
                      id="duration"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="e.g., 2 Months"
                      className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="stipend" className="text-xs font-extrabold text-slate-800">
                      Stipend (₹/mo)
                    </Label>
                    <Input
                      id="stipend"
                      name="stipend"
                      type="number"
                      value={formData.stipend}
                      onChange={handleChange}
                      placeholder="0 for unpaid"
                      className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description" className="text-xs font-extrabold text-slate-800">
                    Track Description
                  </Label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describe program goals and projects..."
                    required
                    className="flex w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm font-medium focus:border-[#2563eb] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="requirements" className="text-xs font-extrabold text-slate-800">
                    Requirements (comma-separated)
                  </Label>
                  <textarea
                    id="requirements"
                    name="requirements"
                    value={formData.requirements}
                    onChange={handleChange}
                    placeholder="e.g., React, Node.js, MongoDB, Git"
                    rows={2}
                    required
                    className="flex w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm font-medium focus:border-[#2563eb] focus:outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-xs"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish Internship Track"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Internships List */}
        <div className="lg:col-span-6">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900">
                Published Tracks ({internships.length})
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Active programs available on the student catalog
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
                </div>
              ) : internships.length === 0 ? (
                <p className="text-center py-12 text-xs font-bold text-slate-500">No internships added yet.</p>
              ) : (
                <ul className="space-y-3">
                  {internships.map((internship) => (
                    <li
                      key={internship._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-[#2563eb]/30 transition-all"
                    >
                      <div className="space-y-1">
                        <p className="font-extrabold text-slate-900 text-base">{internship.title}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-600">
                          <span className="flex items-center gap-1 text-[#2563eb]">
                            <Building2 className="h-3.5 w-3.5" /> {internship.company}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" /> {internship.location}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 pt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" /> {internship.duration}
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="h-3.5 w-3.5 text-slate-400" /> ₹{internship.stipend || 0}/mo
                          </span>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={deletingId === internship._id}
                        onClick={() => removeInternship(internship._id)}
                        className="border-red-200 text-red-600 hover:bg-red-50 font-bold gap-1 self-end sm:self-auto"
                      >
                        {deletingId === internship._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Trash2 className="h-4 w-4" /> Delete
                          </>
                        )}
                      </Button>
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