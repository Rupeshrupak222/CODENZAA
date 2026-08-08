"use client";

import { useEffect, useState } from "react";
import {
  Brain,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Send,
  Zap,
  RefreshCw,
  Cpu,
  Sliders,
  Terminal,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import api from "@/lib/api";

export default function AdminAiSettingsPage() {
  const [status, setStatus] = useState<{ configured: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [latency, setLatency] = useState<number | null>(null);
  const [selectedFeature, setSelectedFeature] = useState("chat");

  const checkStatus = async () => {
    setTesting(true);
    const start = performance.now();
    try {
      const { data } = await api.get("/ai/status");
      if (data.success) {
        setStatus(data.data);
        setLatency(Math.round(performance.now() - start));
        toast.success("AI status refreshed successfully!");
      }
    } catch {
      toast.error("Failed to fetch AI status");
    } finally {
      setTesting(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const handleTestPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setTesting(true);
    setResponse("");
    const start = performance.now();

    try {
      let endpoint = "/ai/chat";
      let payload: Record<string, unknown> = { message: prompt };

      if (selectedFeature === "roadmap") {
        endpoint = "/ai/career-roadmap";
        payload = { targetRole: prompt };
      } else if (selectedFeature === "questions") {
        endpoint = "/ai/interview-questions";
        payload = { role: prompt };
      } else if (selectedFeature === "resume") {
        endpoint = "/ai/resume-analyzer";
        payload = { resumeText: prompt };
      }

      const { data } = await api.post(endpoint, payload);
      setLatency(Math.round(performance.now() - start));

      const aiReply =
        data.data?.reply ||
        data.data?.analysis ||
        data.data?.roadmap ||
        JSON.stringify(data.data, null, 2);

      setResponse(aiReply);
      toast.success("AI response received!");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "AI invocation failed";
      toast.error(msg);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-black text-slate-900">
            <Brain className="h-8 w-8 text-[#2563eb]" />
            AI Engine Management
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Monitor Gemini API health, test model prompts, and manage automated AI features.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={checkStatus}
          disabled={testing}
          className="border-[#2563eb]/30 text-[#2563eb] hover:bg-[#2563eb]/10 font-bold self-start sm:self-auto gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${testing ? "animate-spin" : ""}`} />
          Re-Check Status
        </Button>
      </div>

      {/* Stats KPI Bar */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">API Status</p>
              <div className="flex items-center gap-2 mt-1.5">
                {status?.configured ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <span className="text-lg font-black text-emerald-600">Active</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-amber-500" />
                    <span className="text-lg font-black text-amber-600">Not Configured</span>
                  </>
                )}
              </div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <Zap className="h-6 w-6 text-[#2563eb]" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">Latency</p>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {latency ? `${latency} ms` : "Fast (< 1s)"}
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-50 flex items-center justify-center">
              <Cpu className="h-6 w-6 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">Default Model</p>
              <p className="text-lg font-black text-slate-900 mt-1">Gemini 1.5 Flash</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-cyan-50 flex items-center justify-center">
              <Sliders className="h-6 w-6 text-[#00c6ff]" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#2563eb]/20 shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">Active Modules</p>
              <p className="text-2xl font-black text-slate-900 mt-1">6 AI Features</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column — Config & Docs */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-[#2563eb]/25 shadow-sm">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#2563eb]" />
                Gemini API Environment Setup
              </CardTitle>
              <CardDescription className="text-xs font-bold text-slate-500">
                Configure your API credentials in backend environment
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4 text-sm font-medium leading-relaxed">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <p className="text-xs font-extrabold uppercase text-slate-600">Current Status Summary:</p>
                <p className="text-xs text-slate-800 font-bold">
                  {status?.message || "Checking backend connection..."}
                </p>
              </div>

              <div className="space-y-3 text-xs text-slate-700 font-semibold">
                <p className="font-extrabold text-slate-900">Follow these steps to activate full AI features:</p>
                <ol className="list-decimal pl-5 space-y-2 text-slate-600">
                  <li>
                    Get a free API key from{" "}
                    <a
                      href="https://aistudio.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563eb] underline font-extrabold"
                    >
                      Google AI Studio
                    </a>
                  </li>
                  <li>
                    Open file <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-900 border font-mono">backend/.env</code>
                  </li>
                  <li>
                    Add entry: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[#2563eb] border font-mono">GEMINI_API_KEY=AIzaSy...</code>
                  </li>
                  <li>Save the file — backend automatically connects to Gemini API</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column — Live AI Sandbox */}
        <div className="lg:col-span-7">
          <Card className="border-[#2563eb]/25 shadow-sm h-full flex flex-col">
            <CardHeader className="bg-slate-50/60 border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Terminal className="h-5 w-5 text-[#2563eb]" />
                  Live AI Prompt Sandbox
                </CardTitle>

                {/* Feature Selector */}
                <select
                  value={selectedFeature}
                  onChange={(e) => setSelectedFeature(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-800 focus:border-[#2563eb] focus:outline-none"
                >
                  <option value="chat">Career Chatbot</option>
                  <option value="roadmap">Roadmap Generator</option>
                  <option value="questions">Interview Question Gen</option>
                  <option value="resume">Resume Analyzer</option>
                </select>
              </div>
              <CardDescription className="text-xs font-bold text-slate-500">
                Execute live prompt calls to test Gemini model output quality
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6 flex-1 flex flex-col justify-between space-y-6">
              <form onSubmit={handleTestPrompt} className="space-y-3">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  {selectedFeature === "roadmap"
                    ? "Target Role (e.g. Full Stack Developer):"
                    : selectedFeature === "questions"
                    ? "Target Job Title (e.g. Backend Engineer):"
                    : selectedFeature === "resume"
                    ? "Paste Sample Resume Text:"
                    : "Enter Prompt / Question:"}
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder={
                      selectedFeature === "roadmap"
                        ? "e.g. Full Stack Developer"
                        : selectedFeature === "questions"
                        ? "e.g. React Frontend Lead"
                        : "Ask AI a career or technical question..."
                    }
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="flex-1 rounded-xl border-slate-300 bg-slate-50 text-sm font-semibold focus:border-[#2563eb]"
                  />
                  <Button
                    type="submit"
                    disabled={testing || !prompt.trim()}
                    className="bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl gap-2 shadow-xs shrink-0"
                  >
                    {testing ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Run <Send className="h-3.5 w-3.5" />
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {/* Output Display Terminal */}
              <div className="flex-1 min-h-[200px] rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs text-emerald-400 overflow-y-auto space-y-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[10px] text-slate-400 uppercase font-sans font-bold">
                  <span>Gemini Output Terminal</span>
                  {latency && <span>Response Time: {latency} ms</span>}
                </div>
                {testing ? (
                  <p className="animate-pulse text-amber-400">⚡ Invoking Gemini API... Please wait.</p>
                ) : response ? (
                  <pre className="whitespace-pre-wrap font-mono leading-relaxed text-slate-100">{response}</pre>
                ) : (
                  <p className="text-slate-500 italic">
                    Output will appear here after clicking &quot;Run&quot; above.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
