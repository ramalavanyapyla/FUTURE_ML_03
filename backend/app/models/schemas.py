from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class JobDescriptionRequest(BaseModel):
    text: str
    title: Optional[str] = "Job Position"

class JobDescriptionResponse(BaseModel):
    title: str
    required_skills: List[str]
    skill_categories: Dict[str, List[str]]
    word_count: int
    keywords: List[str]

class CandidateResult(BaseModel):
    name: str
    email: Optional[str]
    filename: str
    education: str
    experience_years: int
    match_score: float
    skill_coverage: float
    skills: Dict[str, List[str]]
    matched_skills: List[str]
    missing_skills: List[str]
    required_skills: List[str]
    recommendation: Dict[str, str]
    stats: Dict[str, int]
    rank: Optional[int] = None

class AnalyticsResponse(BaseModel):
    total_candidates: int
    avg_match_score: float
    top_candidate: Optional[str]
    interviews_recommended: int
    top_skills: List[Dict[str, Any]]
    score_distribution: List[Dict[str, Any]]
    recommendation_breakdown: List[Dict[str, Any]]
