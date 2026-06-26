from fastapi import APIRouter, HTTPException
from app.ml.engine import extract_skills, get_all_skills, preprocess
from collections import Counter

router = APIRouter()

@router.post("/analyze")
async def analyze_job_description(data: dict):
    """Analyze a job description and extract required skills and keywords."""
    jd_text = data.get("text", "")
    title = data.get("title", "Job Position")
    if not jd_text.strip():
        raise HTTPException(status_code=400, detail="Job description text is required")

    skills_dict = extract_skills(jd_text)
    all_skills = get_all_skills(skills_dict)
    tokens = preprocess(jd_text)
    common = Counter(tokens).most_common(20)
    keywords = [w for w, _ in common if len(w) > 3 and w not in {s.lower() for s in all_skills}]

    return {
        "title": title,
        "required_skills": all_skills,
        "skill_categories": skills_dict,
        "word_count": len(jd_text.split()),
        "keywords": keywords[:15]
    }
