# 🤖 TalentAI – Intelligent Resume Screening System
### FUTURE_ML_03 | Future Interns Machine Learning Task 3

> AI-powered resume screening, candidate ranking, and skill gap analysis platform built with Python, FastAPI, and Next.js.

![TalentAI](https://img.shields.io/badge/TalentAI-ML%20Powered-2563EB?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![ML](https://img.shields.io/badge/ML-TF--IDF%20%2B%20Cosine-orange?style=flat-square)

---

## 🎯 Project Overview

TalentAI is a machine learning-powered web application that automatically screens, analyzes, scores, and ranks resumes against a job description. Built to satisfy all internship requirements:

| Requirement | Implementation |
|---|---|
| Resume text cleaning & parsing | Custom NLP pipeline (tokenize → stopwords → lemmatize) |
| Skill extraction | Regex-based pattern matching against 100+ skills knowledge base |
| Job description matching | TF-IDF vectorization + cosine similarity |
| Candidate ranking | Weighted composite scoring (TF-IDF 50% + Skills 35% + Experience 15%) |
| Skill gap identification | Set difference between required and candidate skills |
| Resume screening automation | Bulk upload endpoint processing multiple files simultaneously |
| ML & NLP implementation | Custom TF-IDF from scratch, lemmatization, named entity patterns |

---

## 🏗️ Architecture

```
FUTURE_ML_03/
├── backend/                    # Python FastAPI Backend
│   ├── app/
│   │   ├── main.py            # FastAPI app entry point
│   │   ├── api/               # REST API endpoints
│   │   │   ├── resume.py      # Resume upload & analysis
│   │   │   ├── job.py         # Job description analysis
│   │   │   ├── candidates.py  # Candidate data store
│   │   │   └── analytics.py   # Analytics aggregation
│   │   ├── ml/
│   │   │   └── engine.py      # Core ML engine (TF-IDF, scoring, ranking)
│   │   ├── models/
│   │   │   └── schemas.py     # Pydantic data models
│   │   └── utils/
│   │       └── text_extractor.py  # PDF/DOCX/TXT extraction
│   ├── requirements.txt
│   ├── run.py
│   └── Dockerfile
│
├── frontend/                   # Next.js 14 Frontend
│   ├── src/
│   │   ├── app/               # App router pages
│   │   │   ├── page.tsx       # Landing page
│   │   │   ├── dashboard/     # Dashboard overview
│   │   │   ├── screening/     # Resume upload & analysis
│   │   │   ├── ranking/       # Candidate rankings table
│   │   │   ├── analytics/     # Charts & insights
│   │   │   └── settings/      # Configuration
│   │   ├── components/
│   │   │   ├── layout/        # Sidebar, DashboardLayout
│   │   │   └── ui/            # Reusable UI components
│   │   ├── lib/api.ts         # API client (axios)
│   │   └── types/index.ts     # TypeScript interfaces
│   ├── package.json
│   └── Dockerfile
│
└── docker-compose.yml
```

---

## 🧠 ML/NLP Pipeline

```
Resume Text
     │
     ▼
┌─────────────────┐
│  Text Cleaning  │  lowercase, remove URLs/emails, special chars
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Tokenization   │  split into word tokens
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Stop Word Removal│  filter common words (150+ stop words)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Lemmatization  │  rule-based suffix reduction
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Skill Extraction│  regex pattern matching vs knowledge base
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  TF-IDF Vector  │  term frequency × inverse document frequency
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│Cosine Similarity│  dot product / (|A| × |B|)
└────────┬────────┘
         │
         ▼
┌────────────────────────────────────────┐
│         Composite Score                │
│  = TF-IDF(50%) + Skills(35%) + Exp(15%)│
└────────┬───────────────────────────────┘
         │
         ▼
   Candidate Ranked 🏆
```

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)
```bash
git clone https://github.com/yourusername/FUTURE_ML_03
cd FUTURE_ML_03
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Option 2: Manual Setup

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/resume/upload` | Upload multiple resume files + JD |
| POST | `/api/resume/analyze-text` | Analyze resume text directly |
| POST | `/api/job/analyze` | Extract skills from job description |
| POST | `/api/analytics/summary` | Get analytics for candidate list |
| GET | `/health` | Health check |
| GET | `/docs` | Swagger UI |

---

## 🎨 Features

- **Landing Page** – Animated hero, features, how-it-works, CTAs
- **Dashboard** – KPI cards, top candidates, quick actions
- **Resume Screening** – Drag & drop upload OR paste text, sample data button
- **Candidate Rankings** – Searchable, filterable, sortable table with modal detail view
- **Analytics** – Bar charts, pie charts, radar charts, skill distribution
- **Settings** – API configuration, ML weights display, data management
- **Export CSV** – Download ranked candidates

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| Charts | Recharts (Bar, Pie, Radar) |
| Backend | Python 3.11, FastAPI, Uvicorn |
| File Parsing | pdfplumber, PyPDF2, python-docx |
| ML | Custom TF-IDF, cosine similarity (no heavy dependencies) |
| Containerization | Docker, docker-compose |

---

## 📊 Scoring Algorithm

```python
# Composite scoring formula
match_score = (
    cosine_similarity(resume_tfidf, jd_tfidf) * 0.50  +  # TF-IDF text match
    (matched_skills / required_skills) * 0.35           +  # Skill coverage
    min(experience_years / 10, 1.0) * 0.15                 # Experience bonus
) * 100
```

**Recommendation tiers:**
- 🌟 **Highly Recommended** – Score ≥ 80%
- ✅ **Recommended** – Score 65–79%
- 🔍 **Consider** – Score 45–64%
- ❌ **Not Suitable** – Score < 45%

---

## 👨‍💻 Author

Built for **Future Interns – Machine Learning Internship Task 3**

---

## 📄 License

MIT License – Free to use, modify, and distribute.
