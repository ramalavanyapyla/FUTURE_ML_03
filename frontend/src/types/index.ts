export interface Recommendation {
  level: "Highly Recommended" | "Recommended" | "Consider" | "Not Suitable";
  color: string;
  badge: string;
  action: string;
}

export interface CandidateSkills {
  technical: string[];
  databases: string[];
  cloud: string[];
  tools: string[];
  ml_ai: string[];
  soft: string[];
  all: string[];
}

export interface CandidateStats {
  total_skills: number;
  matched_count: number;
  missing_count: number;
}

export interface Candidate {
  rank: number;
  name: string;
  email: string | null;
  filename: string;
  education: string;
  experience_years: number;
  match_score: number;
  skill_coverage: number;
  skills: CandidateSkills;
  matched_skills: string[];
  missing_skills: string[];
  required_skills: string[];
  recommendation: Recommendation;
  stats: CandidateStats;
}

export interface AnalyticsData {
  total_candidates: number;
  avg_match_score: number;
  top_candidate: string | null;
  interviews_recommended: number;
  top_skills: { skill: string; count: number }[];
  score_distribution: { range: string; count: number }[];
  recommendation_breakdown: { level: string; count: number }[];
}
