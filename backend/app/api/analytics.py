from fastapi import APIRouter
from typing import List
from collections import Counter

router = APIRouter()

@router.post("/summary")
async def get_analytics_summary(data: dict):
    candidates = data.get("candidates", [])
    if not candidates:
        return {
            "total_candidates": 0, "avg_match_score": 0,
            "top_candidate": None, "interviews_recommended": 0,
            "top_skills": [], "score_distribution": [],
            "recommendation_breakdown": []
        }

    scores = [c.get("match_score", 0) for c in candidates]
    avg_score = round(sum(scores) / len(scores), 1)
    top = max(candidates, key=lambda x: x.get("match_score", 0))

    interviews = sum(1 for c in candidates
                     if c.get("recommendation", {}).get("level") in ["Highly Recommended", "Recommended"])

    # Skill frequency
    all_skills = []
    for c in candidates:
        all_skills.extend(c.get("skills", {}).get("all", []))
    skill_counts = Counter(all_skills).most_common(10)
    top_skills = [{"skill": s, "count": count} for s, count in skill_counts]

    # Score distribution
    ranges = [("0-20",0,20),("21-40",21,40),("41-60",41,60),("61-80",61,80),("81-100",81,100)]
    score_dist = [{"range": r, "count": sum(1 for s in scores if lo <= s <= hi)}
                  for r, lo, hi in ranges]

    # Recommendation breakdown
    rec_counts = Counter(c.get("recommendation", {}).get("level", "Unknown") for c in candidates)
    rec_breakdown = [{"level": k, "count": v} for k, v in rec_counts.items()]

    return {
        "total_candidates": len(candidates),
        "avg_match_score": avg_score,
        "top_candidate": top.get("name"),
        "interviews_recommended": interviews,
        "top_skills": top_skills,
        "score_distribution": score_dist,
        "recommendation_breakdown": rec_breakdown
    }
