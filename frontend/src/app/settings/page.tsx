"use client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useState } from "react";

export default function SettingsPage() {
  const [apiUrl, setApiUrl] = useState("http://localhost:8000");
  const [saved, setSaved] = useState(false);

  const save = () => {
    localStorage.setItem("talentai_api_url", apiUrl);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Settings</h1>
          <p className="text-slate-500 mt-1">Configure your TalentAI platform</p>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4">🔌 Backend Configuration</h2>
            <label className="block text-sm font-medium text-slate-700 mb-2">API Base URL</label>
            <input value={apiUrl} onChange={(e) => setApiUrl(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 mb-4" />
            <button onClick={save} className={`px-6 py-2 rounded-lg font-semibold text-sm transition-colors ${saved ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
              {saved ? "✓ Saved!" : "Save Settings"}
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4">🤖 ML Configuration</h2>
            <div className="space-y-3">
              {[
                { label: "TF-IDF Weight", value: "50%" },
                { label: "Skill Coverage Weight", value: "35%" },
                { label: "Experience Weight", value: "15%" },
                { label: "Algorithm", value: "Cosine Similarity" },
              ].map((item) => (
                <div key={item.label} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                  <span className="text-sm text-slate-600">{item.label}</span>
                  <span className="text-sm font-semibold text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4">🗑 Data Management</h2>
            <p className="text-sm text-slate-500 mb-4">Clear all stored candidate data from this session.</p>
            <button onClick={() => { localStorage.removeItem("talentai_candidates"); localStorage.removeItem("talentai_jd"); window.location.reload(); }}
              className="px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors">
              🗑 Clear All Data
            </button>
          </div>

          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
            <h2 className="font-bold text-xl mb-2">Settings</h2>
            <p className="text-blue-100 text-sm">TalentAI – Resume Screening System</p>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
