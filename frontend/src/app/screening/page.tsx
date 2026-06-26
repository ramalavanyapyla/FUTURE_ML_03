"use client";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { uploadResumes } from "@/lib/api";

const SAMPLE_JD = `We are looking for a Senior Machine Learning Engineer with expertise in:
- Python, PyTorch, TensorFlow, scikit-learn
- NLP, transformers, BERT, LLMs
- Data engineering with Pandas, NumPy
- Cloud platforms: AWS or GCP
- Docker, Kubernetes, MLOps
- Strong communication and teamwork skills
- 3+ years experience in machine learning`;

const SAMPLE_RESUME = `John Smith
john.smith@email.com | (555) 123-4567

SUMMARY
Senior ML Engineer with 5 years of experience building NLP and computer vision systems.

SKILLS
Python, PyTorch, TensorFlow, scikit-learn, pandas, numpy
AWS, Docker, Kubernetes, MLOps, CI/CD
NLP, transformers, BERT, GPT, LLMs, RAG
PostgreSQL, MongoDB, Redis
Leadership, communication, teamwork, agile, scrum

EXPERIENCE
Senior ML Engineer - TechCorp (2021-2024)
- Built NLP pipelines processing 1M+ documents/day using Python and PyTorch
- Deployed transformer-based models on AWS with Docker/Kubernetes
- Led a team of 4 engineers, improving model accuracy by 23%

ML Engineer - DataStartup (2019-2021)  
- Developed deep learning models with TensorFlow and scikit-learn
- Implemented feature engineering and statistical analysis pipelines

EDUCATION
Master's in Computer Science - State University (2019)
Bachelor's in Mathematics - City College (2017)`;

export default function ScreeningPage() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [useTextMode, setUseTextMode] = useState(false);
  const [resumeText, setResumeText] = useState("");

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files).filter(
      (f) => f.name.match(/\.(pdf|docx?|txt)$/i)
    );
    setFiles((prev) => [...prev, ...dropped]);
  }, []);

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const handleSubmit = async () => {
    if (!jd.trim()) { setError("Please enter a job description."); return; }

    setLoading(true); setError(""); setProgress(0);

    try {
      const interval = setInterval(() => setProgress((p) => Math.min(p + 8, 90)), 300);

      let result;
      if (useTextMode && resumeText.trim()) {
        const { analyzeResumeText } = await import("@/lib/api");
        const r = await analyzeResumeText(resumeText, jd, "resume.txt");
        result = { candidates: [r.candidate], total_processed: 1, errors: [] };
      } else if (files.length > 0) {
        result = await uploadResumes(files, jd);
      } else {
        setError("Please upload files or enter resume text.");
        clearInterval(interval);
        setLoading(false);
        return;
      }

      clearInterval(interval);
      setProgress(100);

      localStorage.setItem("talentai_candidates", JSON.stringify(result.candidates));
      localStorage.setItem("talentai_jd", jd);

      setTimeout(() => router.push("/ranking"), 500);
    } catch (err: any) {
      setError(err?.response?.data?.detail || err.message || "Analysis failed. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const useSamples = () => {
    setJd(SAMPLE_JD);
    setResumeText(SAMPLE_RESUME);
    setUseTextMode(true);
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Resume Screening</h1>
            <p className="text-slate-500 mt-1">Upload resumes and a job description to start AI analysis.</p>
          </div>
          <button onClick={useSamples} className="text-sm text-blue-600 border border-blue-200 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">
            ✨ Use Sample Data
          </button>
        </div>

        {/* MODE TOGGLE */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setUseTextMode(false)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${!useTextMode ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            📁 File Upload
          </button>
          <button onClick={() => setUseTextMode(true)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${useTextMode ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            📝 Paste Text
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* RESUME INPUT */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4">📄 {useTextMode ? "Resume Text" : "Upload Resumes"}</h2>
            {useTextMode ? (
              <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste resume text here..." rows={10}
                className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 focus:outline-none focus:border-blue-400 resize-none" />
            ) : (
              <>
                <div onDrop={onDrop} onDragOver={(e) => e.preventDefault()}
                  className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer mb-3"
                  onClick={() => document.getElementById("fileInput")?.click()}>
                  <div className="text-4xl mb-2">☁️</div>
                  <p className="text-slate-600 font-medium">Drag & drop resumes here</p>
                  <p className="text-slate-400 text-sm mt-1">PDF, DOCX, TXT • Max 10MB each</p>
                  <input id="fileInput" type="file" multiple accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={onFileInput} />
                </div>
                {files.length > 0 && (
                  <div className="space-y-2">
                    {files.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2 text-sm">
                        <span>📄</span>
                        <span className="flex-1 text-slate-700 truncate">{f.name}</span>
                        <span className="text-slate-400 text-xs">{(f.size / 1024).toFixed(0)}KB</span>
                        <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600">✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* JD INPUT */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4">💼 Job Description</h2>
            <textarea value={jd} onChange={(e) => setJd(e.target.value)}
              placeholder="Paste job description here...&#10;&#10;Include required skills, experience, and responsibilities for best results."
              rows={10}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 focus:outline-none focus:border-blue-400 resize-none" />
            <div className="mt-2 text-xs text-slate-400">{jd.split(/\s+/).filter(Boolean).length} words</div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4 text-sm">⚠️ {error}</div>
        )}

        {loading && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-blue-700 font-medium text-sm">Running ML analysis...</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
            <div className="text-xs text-blue-500 mt-1">
              {progress < 30 ? "Extracting text..." : progress < 60 ? "Running TF-IDF matching..." : progress < 85 ? "Computing skill gaps..." : "Ranking candidates..."}
            </div>
          </div>
        )}

        <button onClick={handleSubmit} disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white py-4 rounded-xl font-bold text-lg transition-colors">
          {loading ? "Analyzing..." : "🚀 Analyze with AI"}
        </button>

        <p className="text-center text-slate-400 text-xs mt-3">
          Powered by TF-IDF vectorization + cosine similarity + skill gap analysis
        </p>
      </div>
    </DashboardLayout>
  );
}
