"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const FEATURES = [
  { icon: "🧠", title: "AI Resume Parsing", desc: "Automatically extract text, skills, and experience from PDF, DOCX, and TXT files using NLP." },
  { icon: "🎯", title: "Smart Job Matching", desc: "TF-IDF vectorization and cosine similarity match candidates to job descriptions with precision." },
  { icon: "📊", title: "Candidate Ranking", desc: "ML-powered scoring ranks every candidate, showing your best matches at the top." },
  { icon: "🔍", title: "Skill Gap Analysis", desc: "Instantly identify missing skills and generate targeted improvement recommendations." },
  { icon: "📈", title: "Analytics Dashboard", desc: "Visual insights on skill distribution, score trends, and hiring success probability." },
  { icon: "📄", title: "Export Reports", desc: "Generate PDF and CSV reports for stakeholders with one click." },
];

const STATS = [
  { value: "10x", label: "Faster Screening" },
  { value: "94%", label: "Match Accuracy" },
  { value: "60%", label: "Reduced Time-to-Hire" },
  { value: "∞", label: "Resumes Processed" },
];

export default function HomePage() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((c) => (c < 1247 ? c + 17 : 1247));
    }, 20);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">T</div>
            <span className="text-xl font-bold text-slate-900">TalentAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How It Works</a>
            <a href="#stats" className="hover:text-blue-600 transition-colors">Results</a>
          </div>
          <Link href="/dashboard" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
            Launch Dashboard →
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero-gradient min-h-screen flex items-center justify-center pt-20 pb-32 relative overflow-hidden">
        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-xl glass-dark p-3 text-xs text-blue-300 animate-pulse-slow"
              style={{
                left: `${[10,75,20,80,5,65][i]}%`,
                top: `${[20,15,60,55,40,75][i]}%`,
                animationDelay: `${i * 0.8}s`,
                opacity: 0.6,
              }}>
              {["Python ✓", "React ✓", "AWS ✓", "TF-IDF", "NLP ✓", "Score: 92%"][i]}
            </div>
          ))}
        </div>

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 rounded-full px-4 py-1.5 text-blue-300 text-sm mb-8">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            ML-Powered • NLP • Real-time Analysis
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
            Hire Smarter with<br />
            <span className="gradient-text">AI-Powered</span><br />
            Resume Screening
          </h1>

          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Automatically analyze, rank, and shortlist candidates in seconds using
            machine learning, TF-IDF matching, and skill gap analysis.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard" className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5">
              🚀 Start Screening Now
            </Link>
            <Link href="/screening" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-8 py-4 rounded-xl font-semibold text-lg transition-all backdrop-blur-sm">
              📤 Upload Resumes
            </Link>
          </div>

          <div className="mt-12 text-slate-400 text-sm">
            <span className="text-green-400 font-semibold">{count.toLocaleString()}+</span> resumes analyzed today
          </div>
        </div>
      </section>

      {/* STATS */}
      <section id="stats" className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl md:text-5xl font-extrabold gradient-text mb-2">{stat.value}</div>
                <div className="text-slate-500 text-sm font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
              Everything you need to hire the best
            </h2>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto">
              Powered by machine learning algorithms that understand context, skills, and candidate fit.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="bg-white rounded-2xl p-6 border border-slate-100 card-hover shadow-sm">
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-slate-900 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">How TalentAI Works</h2>
          <p className="text-slate-400 text-xl mb-16">From upload to shortlist in under 60 seconds</p>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Upload Resumes", desc: "Drag & drop PDF, DOCX, or TXT files in bulk." },
              { step: "02", title: "Add Job Description", desc: "Paste or type the JD. AI extracts key requirements." },
              { step: "03", title: "ML Analysis", desc: "TF-IDF + cosine similarity scores every candidate." },
              { step: "04", title: "View Rankings", desc: "See ranked candidates with skill gaps and recommendations." },
            ].map((item) => (
              <div key={item.step} className="text-left">
                <div className="text-5xl font-black text-blue-600/30 mb-3">{item.step}</div>
                <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">Ready to transform your hiring?</h2>
          <p className="text-blue-100 text-xl mb-8">Start screening smarter with AI — no setup required.</p>
          <Link href="/dashboard" className="inline-block bg-white text-blue-700 px-10 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition-colors shadow-xl">
            Get Started Free →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs">T</div>
            <span className="text-white font-bold">TalentAI</span>
          </div>
          <p className="text-sm">Built for resume screening using machine learning & NLP</p>

          <p className="text-sm">© 2024 TalentAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
