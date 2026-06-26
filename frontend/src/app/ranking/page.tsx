"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";
import { Candidate } from "@/types";

function ScoreBar({ value }: { value: number }) {
  const color = value >= 80 ? "#22C55E" : value >= 65 ? "#3B82F6" : value >= 45 ? "#F59E0B" : "#EF4444";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-slate-100 rounded-full h-2">
        <div className="h-2 rounded-full transition-all" style={{ width: `${value}%`, backgroundColor: color }}></div>
      </div>
      <span className="text-sm font-bold" style={{ color }}>{value}%</span>
    </div>
  );
}

function CandidateModal({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
              {candidate.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">{candidate.name}</h2>
              <p className="text-slate-500">{candidate.email || "No email found"}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl">✕</button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center bg-blue-50 rounded-xl p-3">
            <div className="text-2xl font-extrabold text-blue-600">{candidate.match_score}%</div>
            <div className="text-xs text-slate-500">Match Score</div>
          </div>
          <div className="text-center bg-green-50 rounded-xl p-3">
            <div className="text-2xl font-extrabold text-green-600">{candidate.skill_coverage}%</div>
            <div className="text-xs text-slate-500">Skill Coverage</div>
          </div>
          <div className="text-center bg-purple-50 rounded-xl p-3">
            <div className="text-2xl font-extrabold text-purple-600">{candidate.experience_years}y</div>
            <div className="text-xs text-slate-500">Experience</div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 mb-2">✅ Matched Skills ({candidate.matched_skills.length})</h3>
            <div className="flex flex-wrap gap-1.5">
              {candidate.matched_skills.length ? candidate.matched_skills.map((s) => (
                <span key={s} className="skill-badge matched">{s}</span>
              )) : <span className="text-slate-400 text-sm">None matched</span>}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 mb-2">❌ Missing Skills ({candidate.missing_skills.length})</h3>
            <div className="flex flex-wrap gap-1.5">
              {candidate.missing_skills.length ? candidate.missing_skills.map((s) => (
                <span key={s} className="skill-badge missing">{s}</span>
              )) : <span className="text-green-500 text-sm font-medium">No missing skills! 🎉</span>}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 mb-2">🛠 All Skills ({candidate.skills.all.length})</h3>
            <div className="flex flex-wrap gap-1.5">
              {candidate.skills.all.map((s) => (
                <span key={s} className="skill-badge">{s}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-xl" style={{ background: `${candidate.recommendation.color}15`, border: `1px solid ${candidate.recommendation.color}30` }}>
          <div className="font-bold" style={{ color: candidate.recommendation.color }}>
            {candidate.recommendation.badge} {candidate.recommendation.level}
          </div>
          <div className="text-sm text-slate-600 mt-1">Recommended action: {candidate.recommendation.action}</div>
        </div>
      </div>
    </div>
  );
}

export default function RankingPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [search, setSearch] = useState("");
  const [filterRec, setFilterRec] = useState("All");
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [sortKey, setSortKey] = useState<"rank" | "match_score" | "experience_years">("rank");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("talentai_candidates");
      if (stored) setCandidates(JSON.parse(stored));
    } catch {}
  }, []);

  const filtered = candidates
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.filename.toLowerCase().includes(search.toLowerCase()))
    .filter((c) => filterRec === "All" || c.recommendation.level === filterRec)
    .sort((a, b) => (sortKey === "rank" ? (a.rank || 0) - (b.rank || 0) : b[sortKey] - a[sortKey]));

  const exportCSV = () => {
    const headers = ["Rank","Name","Email","Match Score","Skill Coverage","Experience","Education","Recommendation"];
    const rows = filtered.map((c) => [
      c.rank, c.name, c.email || "", c.match_score, c.skill_coverage,
      c.experience_years, c.education, c.recommendation.level
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "candidates.csv"; a.click();
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Candidate Rankings</h1>
            <p className="text-slate-500 mt-1">{candidates.length} candidates ranked by AI match score</p>
          </div>
          <div className="flex gap-2">
            <Link href="/screening" className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">+ New Screening</Link>
            <button onClick={exportCSV} className="text-sm bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">⬇ Export CSV</button>
          </div>
        </div>

        {candidates.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-slate-100">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">No candidates yet</h2>
            <p className="text-slate-500 mb-4">Run a screening to see AI-powered candidate rankings here.</p>
            <Link href="/screening" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">Start Screening</Link>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-6 flex flex-wrap gap-3">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search candidates..."
                className="flex-1 min-w-48 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
              <select value={filterRec} onChange={(e) => setFilterRec(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none text-slate-700">
                <option>All</option>
                <option>Highly Recommended</option>
                <option>Recommended</option>
                <option>Consider</option>
                <option>Not Suitable</option>
              </select>
              <select value={sortKey} onChange={(e) => setSortKey(e.target.value as any)}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none text-slate-700">
                <option value="rank">Sort: Rank</option>
                <option value="match_score">Sort: Score</option>
                <option value="experience_years">Sort: Experience</option>
              </select>
            </div>

            <div className="space-y-3">
              {filtered.map((c) => (
                <div key={c.rank} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex flex-col md:flex-row items-start md:items-center gap-4 card-hover cursor-pointer"
                  onClick={() => setSelected(c)}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-lg flex-shrink-0 ${
                    c.rank === 1 ? "bg-yellow-100 text-yellow-600" :
                    c.rank === 2 ? "bg-slate-100 text-slate-600" :
                    c.rank === 3 ? "bg-orange-100 text-orange-600" : "bg-blue-50 text-blue-600"
                  }`}>
                    {c.rank === 1 ? "🥇" : c.rank === 2 ? "🥈" : c.rank === 3 ? "🥉" : `#${c.rank}`}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900">{c.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: `${c.recommendation.color}15`, color: c.recommendation.color }}>
                        {c.recommendation.badge} {c.recommendation.level}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{c.education} • {c.experience_years}y exp • {c.stats.total_skills} skills</div>
                  </div>

                  <div className="w-40 flex-shrink-0">
                    <div className="text-xs text-slate-500 mb-1">Match Score</div>
                    <ScoreBar value={c.match_score} />
                  </div>

                  <div className="w-40 flex-shrink-0">
                    <div className="text-xs text-slate-500 mb-1">Skill Coverage</div>
                    <ScoreBar value={c.skill_coverage} />
                  </div>

                  <div className="text-blue-400 text-sm flex-shrink-0">View →</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {selected && <CandidateModal candidate={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
