from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from typing import List, Optional
from app.ml.engine import analyze_candidate, rank_candidates
from app.utils.text_extractor import extract_text_from_file

router = APIRouter()

@router.post("/upload")
async def upload_resumes(
    files: List[UploadFile] = File(...),
    job_description: str = Form(...)
):
    """Upload and analyze multiple resumes against a job description."""
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded")
    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description is required")

    results = []
    errors = []

    for file in files:
        try:
            content = await file.read()
            if len(content) > 10 * 1024 * 1024:  # 10MB limit
                errors.append({"filename": file.filename, "error": "File too large (max 10MB)"})
                continue
            resume_text = extract_text_from_file(content, file.filename or "resume.txt")
            if len(resume_text.strip()) < 50:
                errors.append({"filename": file.filename, "error": "Could not extract meaningful text"})
                continue
            result = analyze_candidate(resume_text, job_description, file.filename or "resume")
            results.append(result)
        except Exception as e:
            errors.append({"filename": file.filename or "unknown", "error": str(e)})

    ranked = rank_candidates(results)
    return {
        "success": True,
        "total_processed": len(ranked),
        "errors": errors,
        "candidates": ranked
    }

@router.post("/analyze-text")
async def analyze_resume_text(data: dict):
    """Analyze resume text directly (no file upload)."""
    resume_text = data.get("resume_text", "")
    jd_text = data.get("job_description", "")
    filename = data.get("filename", "resume.txt")

    if not resume_text or not jd_text:
        raise HTTPException(status_code=400, detail="Both resume_text and job_description are required")

    result = analyze_candidate(resume_text, jd_text, filename)
    result["rank"] = 1
    return {"success": True, "candidate": result}
