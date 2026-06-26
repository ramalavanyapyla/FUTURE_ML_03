import axios from "axios";
import { Candidate, AnalyticsData } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({ baseURL: API_BASE, timeout: 30000 });

export async function uploadResumes(
  files: File[],
  jobDescription: string
): Promise<{ candidates: Candidate[]; total_processed: number; errors: any[] }> {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  form.append("job_description", jobDescription);
  const { data } = await api.post("/api/resume/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function analyzeJobDescription(text: string, title?: string) {
  const { data } = await api.post("/api/job/analyze", { text, title });
  return data;
}

export async function getAnalytics(candidates: Candidate[]): Promise<AnalyticsData> {
  const { data } = await api.post("/api/analytics/summary", { candidates });
  return data;
}

export async function analyzeResumeText(resumeText: string, jobDescription: string, filename?: string) {
  const { data } = await api.post("/api/resume/analyze-text", {
    resume_text: resumeText,
    job_description: jobDescription,
    filename: filename || "resume.txt",
  });
  return data;
}

export default api;
