"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Candidate } from "@/types";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ["#22C55E","#3B82F6","#F59E0B","#EF4444","#8B5CF6","#06B6D4","#F97316","#84CC16"];

export default function AnalyticsPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    try {
      const s = localStorage.getItem("talentai_candidates");
      if (s) setCandidates(JSON.parse(s));
    } catch {}
  }, []);

  if (candidates.length === 0) {
    return (
      <DashboardLayout>
        <div className="text-center py-24">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">No data yet</h2>
          <p className="text-slate-500">Run a screening first to see analytics.</p>
        </div>
      </DashboardLayout>
    );
  }

  const avgScore = Math.round(candidates.reduce((s, c) => s + c.match_score, 0) / candidates.length);
  const interviews = candidates.filter((c) => ["Highly Recommended","Recommended"].includes(c.recommendation.level)).length;

  // Score distribution
  const scoreRanges = [
    { range: "0–20", count: candidates.filter((c) => c.match_score <= 20).length },
    { range: "21–40", count: candidates.filter((c) => c.match_score > 20 && c.match_score <= 40).length },
    { range: "41–60", count: candidates.filter((c) => c.match_score > 40 && c.match_score <= 60).length },
    { range: "61–80", count: candidates.filter((c) => c.match_score > 60 && c.match_score <= 80).length },
    { range: "81–100", count: candidates.filter((c) => c.match_score > 80).length },
  ];

  // Top skills
  const skillCounter: Record<string, number> = {};
  candidates.forEach((c) => c.skills.all.forEach((s) => { skillCounter[s] = (skillCounter[s] || 0) + 1; }));
  const topSkills = Object.entries(skillCounter).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([skill, count]) => ({ skill, count }));

  // Recommendation breakdown
  const recCounts: Record<string, number> = {};
  candidates.forEach((c) => { recCounts[c.recommendation.level] = (recCounts[c.recommendation.level] || 0) + 1; });
  const recData = Object.entries(recCounts).map(([name, value]) => ({ name, value }));

  // Skill category radar
  const catTotals: Record<string, number> = {};
  candidates.forEach((c) => {
    Object.entries(c.skills).forEach(([cat, skills]) => {
      if (cat !== "all") catTotals[cat] = (catTotals[cat] || 0) + (skills as string[]).length;
    });
  });
  const radarData = Object.entries(catTotals).map(([cat, val]) => ({
    subject: cat.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    count: Math.round(val / candidates.length * 10) / 10,
  }));

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Analytics</h1>
          <p className="text-slate-500 mt-1">Hiring insights powered by machine learning</p>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Candidates", value: candidates.length, icon: "👥", color: "text-blue-600 bg-blue-50" },
            { label: "Avg Match Score", value: `${avgScore}%`, icon: "📊", color: "text-purple-600 bg-purple-50" },
            { label: "Interview Ready", value: interviews, icon: "✅", color: "text-green-600 bg-green-50" },
            { label: "Hiring Rate", value: `${Math.round((interviews / candidates.length) * 100)}%`, icon: "🎯", color: "text-amber-600 bg-amber-50" },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
              <div className={`inline-flex w-10 h-10 rounded-xl items-center justify-center text-xl mb-3 ${kpi.color}`}>{kpi.icon}</div>
              <div className="text-2xl font-extrabold text-slate-900">{kpi.value}</div>
              <div className="text-sm text-slate-500">{kpi.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* Score Distribution */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">📈 Score Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={scoreRanges}>
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recommendation Pie */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">🎯 Recommendation Breakdown</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={recData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {recData.map((_, i) => <Cell key={i} fill={["#22C55E","#3B82F6","#F59E0B","#EF4444"][i % 4]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top Skills */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">🛠 Top Skills Found</h3>
            <div className="space-y-2">
              {topSkills.map((item, i) => (
                <div key={item.skill} className="flex items-center gap-3">
                  <div className="text-xs text-slate-400 w-4">{i + 1}</div>
                  <div className="flex-1 bg-slate-100 rounded-full h-2">
                    <div className="h-2 rounded-full" style={{ width: `${(item.count / candidates.length) * 100}%`, backgroundColor: COLORS[i % COLORS.length] }}></div>
                  </div>
                  <div className="text-sm text-slate-700 w-24 text-right font-medium">{item.skill}</div>
                  <div className="text-xs text-slate-400 w-8 text-right">{item.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Skill Category Radar */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-4">🕸 Avg Skills by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                <Radar name="Avg" dataKey="count" stroke="#2563EB" fill="#2563EB" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
