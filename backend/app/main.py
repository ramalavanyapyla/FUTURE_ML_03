from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import resume, job, candidates, analytics

app = FastAPI(
    title="TalentAI Resume Screening API",
    description="AI-powered resume screening and candidate ranking system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router, prefix="/api/resume", tags=["Resume"])
app.include_router(job.router, prefix="/api/job", tags=["Job"])
app.include_router(candidates.router, prefix="/api/candidates", tags=["Candidates"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])

@app.get("/")
def root():
    return {"message": "TalentAI API is running", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}
