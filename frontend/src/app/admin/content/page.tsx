"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FileText, Loader2, Plus, Trash2, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";

interface BlogItem {
  _id: string;
  title: string;
  excerpt?: string;
  category?: string;
  isPublished: boolean;
  createdAt?: string;
}

export default function AdminContentPage() {
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "Career & Tech",
    isPublished: true,
  });

  const load = () => {
    setLoading(true);
    api
      .get("/admin/blogs")
      .then(({ data }) => {
        if (data.success) setBlogs(data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/admin/blogs", form);
      if (data.success) {
        toast.success("Blog article published successfully!");
        setForm({ title: "", excerpt: "", content: "", category: "Career & Tech", isPublished: true });
        load();
      }
    } catch {
      toast.error("Failed to create blog post");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this blog post?")) return;
    setDeletingId(id);
    try {
      await api.delete(`/admin/blogs/${id}`);
      toast.success("Blog deleted");
      load();
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <FileText className="h-8 w-8 text-[#2563eb]" />
            Content & Articles Management
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Publish career guides, announcements, and platform articles for Codenza visitors.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Blog Post Form */}
        <div className="lg:col-span-6">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#2563eb]" /> Publish New Article
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Write blog posts and career news updates
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              <form onSubmit={create} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="blogTitle" className="text-xs font-extrabold text-slate-800">
                    Article Title
                  </Label>
                  <Input
                    id="blogTitle"
                    placeholder="e.g. 10 Skills Needed for Full-Stack Internships in 2026"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="categorySelect" className="text-xs font-extrabold text-slate-800">
                      Category
                    </Label>
                    <select
                      id="categorySelect"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 focus:border-[#2563eb] focus:outline-none"
                    >
                      <option value="Career & Tech">Career & Tech</option>
                      <option value="Internship Advice">Internship Advice</option>
                      <option value="AI Industry Updates">AI Industry Updates</option>
                      <option value="Codenza News">Codenza News</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="statusSelect" className="text-xs font-extrabold text-slate-800">
                      Publish Status
                    </Label>
                    <select
                      id="statusSelect"
                      value={form.isPublished ? "true" : "false"}
                      onChange={(e) => setForm({ ...form, isPublished: e.target.value === "true" })}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-slate-900 focus:border-[#2563eb] focus:outline-none"
                    >
                      <option value="true">Published</option>
                      <option value="false">Draft</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="blogExcerpt" className="text-xs font-extrabold text-slate-800">
                    Short Excerpt
                  </Label>
                  <Input
                    id="blogExcerpt"
                    placeholder="Brief summary displayed on cards..."
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    className="rounded-xl border-slate-300 bg-slate-50 text-xs font-semibold focus:border-[#2563eb]"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="blogContent" className="text-xs font-extrabold text-slate-800">
                    Article Full Body
                  </Label>
                  <textarea
                    id="blogContent"
                    rows={6}
                    placeholder="Write your article content here..."
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs font-medium focus:border-[#2563eb] focus:outline-none"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold h-11 rounded-xl shadow-xs"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Publish Article"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Blog Post List */}
        <div className="lg:col-span-6">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Globe className="h-5 w-5 text-[#2563eb]" /> Published Articles ({blogs.length})
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Active platform articles
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
                </div>
              ) : blogs.length === 0 ? (
                <p className="text-center py-12 text-xs font-bold text-slate-500">No blog articles published yet.</p>
              ) : (
                <ul className="space-y-3">
                  {blogs.map((b) => (
                    <li
                      key={b._id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-[#2563eb]/30 transition-all"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-black text-[#2563eb]">
                            {b.category || "General"}
                          </span>
                          {!b.isPublished && (
                            <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-black text-amber-700">
                              Draft
                            </span>
                          )}
                        </div>
                        <p className="font-extrabold text-slate-900 text-sm sm:text-base">{b.title}</p>
                        {b.excerpt && <p className="text-xs text-slate-500 font-semibold line-clamp-1">{b.excerpt}</p>}
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={deletingId === b._id}
                        onClick={() => remove(b._id)}
                        className="border-red-200 text-red-600 hover:bg-red-50 font-bold gap-1 shrink-0"
                      >
                        {deletingId === b._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <>
                            <Trash2 className="h-3.5 w-3.5" /> Delete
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
