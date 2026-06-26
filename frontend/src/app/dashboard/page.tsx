"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";

interface StoreCandidate {
  name: string;
  match_score: number;
  recommendation?: { level: string };
  skills?: { all: string[] };
  missing_skills?: string[];
  rank?: number;
  education?: string;
  experience_years?: number;
}

function StatCard({ icon, label, value, sub, color }: { icon: string; label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm card-hover">
      <div className="flex items-start justify-between mb-4">
        <div className="text-3xl">{icon}</div>
        <div className={`text-xs font-semibold px-2 py-1 rounded-full ${color || "bg-blue-50 text-blue-600"}`}>{sub || "Live"}</div>
      </div>
      <div className="text-3xl font-extrabold text-slate-900 mb-1">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [candidates, setCandidates] = useState<StoreCandidate[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("talentai_candidates");
      if (stored) setCandidates(JSON.parse(stored));
    } catch {}
  }, []);

  const avgScore = candidates.length
    ? Math.round(candidates.reduce((s, c) => s + c.match_score, 0) / candidates.length)
    : 0;
  const topCandidate = candidates.length
    ? candidates.reduce((a, b) => (a.match_score > b.match_score ? a : b))
    : null;
  const interviews = candidates.filter(
    (c) => c.recommendation?.level === "Highly Recommended" || c.recommendation?.level === "Recommended"
  ).length;
  const totalMissing = candidates.reduce((s, c) => s + (c.missing_skills?.length || 0), 0);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back, HR Manager. Here's your hiring overview.</p>
        </div>

        {candidates.length === 0 && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-8 mb-8 text-center">
            <div className="text-5xl mb-3">🚀</div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Get started with your first screening</h2>
            <p className="text-slate-500 mb-4">Upload resumes and a job description to see AI-powered rankings and insights.</p>
            <Link href="/screening" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
              Start Screening →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="👥" label="Total Candidates" value={candidates.length} sub="Screened" color="bg-blue-50 text-blue-600" />
          <StatCard icon="📊" label="Avg Match Score" value={`${avgScore}%`} sub="ML Score" color="bg-purple-50 text-purple-600" />
          <StatCard icon="🏆" label="Top Candidate" value={topCandidate ? topCandidate.name.split(" ")[0] : "—"} sub="Best Fit" color="bg-green-50 text-green-600" />
          <StatCard icon="📅" label="Interviews Recommended" value={interviews} sub="Shortlisted" color="bg-amber-50 text-amber-600" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">🏅 Top Candidates</h3>
            {candidates.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">No candidates yet. Upload resumes to get started.</p>
            ) : (
              <div className="space-y-3">
                {candidates.slice(0, 5).map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-400">{c.education} • {c.experience_years}y exp</div>
                    </div>
                    <div className="text-sm font-bold text-blue-600">{c.match_score}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">⚡ Quick Actions</h3>
            <div className="space-y-3">
              {[
                { href: "/screening", icon: "📤", label: "Upload New Resumes", desc: "Add more candidates to screen" },
                { href: "/ranking", icon: "🏆", label: "View Full Rankings", desc: "See all ranked candidates" },
                { href: "/analytics", icon: "📊", label: "View Analytics", desc: "Insights and skill distribution" },
              ].map((action) => (
                <Link key={action.href} href={action.href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                  <div className="text-2xl">{action.icon}</div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">{action.label}</div>
                    <div className="text-xs text-slate-400">{action.desc}</div>
                  </div>
                  <span className="text-slate-300 group-hover:text-blue-400">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {candidates.length > 0 && (
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-xl mb-1">🎯 AI Screening Summary</h3>
                <p className="text-blue-100 text-sm">
                  Analyzed <strong>{candidates.length}</strong> candidates •{" "}
                  <strong>{interviews}</strong> interview-ready •{" "}
                  <strong>{totalMissing}</strong> skill gaps identified
                </p>
              </div>
              <Link href="/ranking" className="bg-white text-blue-700 px-5 py-2 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-colors">
                View Rankings
              </Link>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
