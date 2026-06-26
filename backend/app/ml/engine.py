"""
TalentAI - Core ML Engine
Resume parsing, skill extraction, TF-IDF cosine similarity, ranking
"""

import re
import math
import datetime
from collections import Counter
from typing import List, Dict, Tuple, Optional

TECH_SKILLS = {
    "programming": [
        "python","javascript","typescript","java","c++","c#","go","rust",
        "kotlin","swift","r","scala","ruby","php","dart","bash","shell","matlab"
    ],
    "frameworks": [
        "react","nextjs","vue","angular","svelte","django","flask","fastapi",
        "spring","express","nestjs","laravel","rails","pytorch","tensorflow",
        "keras","sklearn","scikit-learn","pandas","numpy","langchain","xgboost","lightgbm"
    ],
    "databases": [
        "postgresql","mysql","sqlite","mongodb","redis","elasticsearch",
        "cassandra","dynamodb","firebase","supabase","oracle","neo4j","pinecone"
    ],
    "cloud": [
        "aws","azure","gcp","google cloud","heroku","vercel","netlify",
        "docker","kubernetes","terraform","ansible","ci/cd","github actions","jenkins"
    ],
    "tools": [
        "git","github","gitlab","linux","unix","jupyter","postman","figma",
        "jira","confluence","tableau","power bi","grafana","prometheus"
    ],
    "ml_ai": [
        "machine learning","deep learning","nlp","natural language processing",
        "computer vision","reinforcement learning","neural networks","llm","rag",
        "bert","gpt","transformers","data science","data engineering","mlops",
        "feature engineering","statistical analysis"
    ],
    "soft_skills": [
        "leadership","communication","teamwork","problem solving","critical thinking",
        "time management","project management","agile","scrum","mentoring",
        "collaboration","adaptability","creativity","research","documentation"
    ]
}

ALL_SKILLS_FLAT: Dict[str, str] = {}
for _cat, _skills in TECH_SKILLS.items():
    for _skill in _skills:
        ALL_SKILLS_FLAT[_skill.lower()] = _cat

STOP_WORDS = {
    "a","an","the","and","or","but","in","on","at","to","for","of","with","by",
    "from","is","are","was","were","be","been","being","have","has","had","do",
    "does","did","will","would","could","should","may","might","i","me","my","we",
    "our","you","your","he","she","it","they","them","his","her","its","their",
    "this","that","these","those","who","which","what","where","when","how","why",
    "so","as","not","no","also","then","about","before","after","during","into",
    "work","worked","working","using","used","use","include","includes","including",
    "develop","developed","developing","build","built","building","implement","create"
}

def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r'http\S+|www\.\S+', ' ', text)
    text = re.sub(r'\S+@\S+', ' ', text)
    text = re.sub(r'[^\w\s\+\#\.]', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def tokenize(text: str) -> List[str]:
    return [t for t in clean_text(text).split() if len(t) > 1]

def remove_stopwords(tokens: List[str]) -> List[str]:
    return [t for t in tokens if t not in STOP_WORDS]

def simple_lemmatize(word: str) -> str:
    for suffix, replacement in [("ies","y"),("ied","y"),("ing",""),("tion",""),
                                  ("ness",""),("ment",""),("ed",""),("es",""),("s","")]:
        if word.endswith(suffix) and len(word) - len(suffix) > 2:
            return word[:-len(suffix)] + replacement
    return word

def preprocess(text: str) -> List[str]:
    tokens = remove_stopwords(tokenize(text))
    return [simple_lemmatize(t) for t in tokens]

def extract_skills(text: str) -> Dict[str, List[str]]:
    text_lower = text.lower()
    found: Dict[str, List[str]] = {cat: [] for cat in TECH_SKILLS}
    for category, skills in TECH_SKILLS.items():
        for skill in skills:
            if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
                if skill not in found[category]:
                    found[category].append(skill)
    return found

def get_all_skills(skills_dict: Dict[str, List[str]]) -> List[str]:
    return [s for skills in skills_dict.values() for s in skills]

def compute_tf(tokens: List[str]) -> Dict[str, float]:
    if not tokens:
        return {}
    counter = Counter(tokens)
    total = len(tokens)
    return {w: c / total for w, c in counter.items()}

def compute_idf(docs: List[List[str]]) -> Dict[str, float]:
    n = len(docs)
    df: Dict[str, int] = {}
    for doc in docs:
        for word in set(doc):
            df[word] = df.get(word, 0) + 1
    return {w: math.log((n + 1) / (c + 1)) + 1 for w, c in df.items()}

def compute_tfidf_vector(tf: Dict[str, float], idf: Dict[str, float]) -> Dict[str, float]:
    return {w: v * idf.get(w, 1.0) for w, v in tf.items()}

def cosine_similarity(vec_a: Dict[str, float], vec_b: Dict[str, float]) -> float:
    common = set(vec_a) & set(vec_b)
    if not common:
        return 0.0
    dot = sum(vec_a[w] * vec_b[w] for w in common)
    mag_a = math.sqrt(sum(v**2 for v in vec_a.values()))
    mag_b = math.sqrt(sum(v**2 for v in vec_b.values()))
    if mag_a == 0 or mag_b == 0:
        return 0.0
    return dot / (mag_a * mag_b)

def extract_name(text: str) -> str:
    lines = [l.strip() for l in text.strip().split('\n') if l.strip()]
    skip = {'resume','curriculum','vitae','cv','profile','summary','objective'}
    for line in lines[:6]:
        words = line.split()
        if 2 <= len(words) <= 4 and all(w[0].isupper() for w in words if w.isalpha()):
            if not any(w.lower() in skip for w in words):
                return line.title()
    return "Unknown Candidate"

def extract_email(text: str) -> Optional[str]:
    match = re.search(r'\b[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}\b', text)
    return match.group() if match else None

def extract_experience_years(text: str) -> int:
    for pattern in [r'(\d+)\+?\s*years?\s*of\s*experience',r'(\d+)\+?\s*years?\s*experience',
                    r'over\s*(\d+)\s*years?']:
        match = re.search(pattern, text.lower())
        if match:
            return int(match.group(1))
    year_ranges = re.findall(r'20(\d\d)\s*[-]\s*(?:20(\d\d)|present|current)', text.lower())
    cy = datetime.datetime.now().year % 100
    total = sum(max(0,(cy if not e else int(e)) - int(s)) for s,e in year_ranges)
    return min(total, 25) if total else 0

def extract_education(text: str) -> str:
    t = text.lower()
    if any(k in t for k in ['phd','ph.d','doctorate']): return "PhD"
    if any(k in t for k in ['master','m.s.','mba','m.tech']): return "Master's"
    if any(k in t for k in ['bachelor','b.s.','b.e.','b.tech','undergraduate']): return "Bachelor's"
    if any(k in t for k in ['associate','diploma','certificate']): return "Associate/Diploma"
    return "Not Specified"

def compute_skill_match(candidate_skills: List[str], required_skills: List[str]) -> Tuple[List[str], List[str], float]:
    if not required_skills:
        return candidate_skills, [], 100.0
    cs = {s.lower() for s in candidate_skills}
    matched = [s for s in required_skills if s.lower() in cs]
    missing = [s for s in required_skills if s.lower() not in cs]
    coverage = (len(matched) / len(required_skills)) * 100
    return matched, missing, round(coverage, 1)

def compute_match_score(resume_text: str, jd_text: str,
                        candidate_skills: List[str], required_skills: List[str],
                        experience_years: int) -> float:
    docs = [preprocess(resume_text), preprocess(jd_text)]
    idf = compute_idf(docs)
    rv = compute_tfidf_vector(compute_tf(docs[0]), idf)
    jv = compute_tfidf_vector(compute_tf(docs[1]), idf)
    similarity = cosine_similarity(rv, jv)
    _, _, skill_coverage = compute_skill_match(candidate_skills, required_skills)
    skill_score = skill_coverage / 100
    exp_score = min(experience_years / 10, 1.0)
    final = (similarity * 0.50) + (skill_score * 0.35) + (exp_score * 0.15)
    return round(min(final * 100, 99.5), 1)

def get_recommendation(score: float) -> Dict:
    if score >= 80:
        return {"level":"Highly Recommended","color":"#22C55E","badge":"🌟","action":"Schedule Interview"}
    elif score >= 65:
        return {"level":"Recommended","color":"#3B82F6","badge":"✅","action":"Review Profile"}
    elif score >= 45:
        return {"level":"Consider","color":"#F59E0B","badge":"🔍","action":"Further Assessment"}
    else:
        return {"level":"Not Suitable","color":"#EF4444","badge":"❌","action":"Archive"}

def analyze_candidate(resume_text: str, jd_text: str, filename: str = "resume.pdf") -> Dict:
    name = extract_name(resume_text)
    email = extract_email(resume_text)
    education = extract_education(resume_text)
    experience_years = extract_experience_years(resume_text)
    candidate_skills_dict = extract_skills(resume_text)
    all_candidate_skills = get_all_skills(candidate_skills_dict)
    jd_skills_dict = extract_skills(jd_text)
    all_required_skills = get_all_skills(jd_skills_dict)
    matched, missing, skill_coverage = compute_skill_match(all_candidate_skills, all_required_skills)
    score = compute_match_score(resume_text, jd_text, all_candidate_skills, all_required_skills, experience_years)
    recommendation = get_recommendation(score)
    return {
        "name": name, "email": email, "filename": filename,
        "education": education, "experience_years": experience_years,
        "match_score": score, "skill_coverage": skill_coverage,
        "skills": {
            "technical": candidate_skills_dict.get("programming", []) + candidate_skills_dict.get("frameworks", []),
            "databases": candidate_skills_dict.get("databases", []),
            "cloud": candidate_skills_dict.get("cloud", []),
            "tools": candidate_skills_dict.get("tools", []),
            "ml_ai": candidate_skills_dict.get("ml_ai", []),
            "soft": candidate_skills_dict.get("soft_skills", []),
            "all": all_candidate_skills
        },
        "matched_skills": matched, "missing_skills": missing,
        "required_skills": all_required_skills,
        "recommendation": recommendation,
        "stats": {"total_skills": len(all_candidate_skills),
                  "matched_count": len(matched), "missing_count": len(missing)}
    }

def rank_candidates(candidates: List[Dict]) -> List[Dict]:
    sorted_c = sorted(candidates, key=lambda x: x["match_score"], reverse=True)
    for i, c in enumerate(sorted_c):
        c["rank"] = i + 1
    return sorted_c
