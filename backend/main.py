"""
AI Resume Screening System — FastAPI Backend
"""

import os
import json
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import init_db, create_job, get_jobs, get_job, delete_job, create_candidate, \
    get_candidates, get_candidate, save_match_score, get_matches_for_job, get_stats
from nlp_pipeline import extract_text, extract_entities, blind_screen, load_spacy_model
from scorer import compute_match_score

app = FastAPI(title="AI Resume Screening System", version="1.0.0")

# CORS for React frontend
cors_origins = os.environ.get("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.on_event("startup")
def startup():
    init_db()
    load_spacy_model()


# ── Health Check ──────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "service": "AI Resume Screening System"}


# ── Job Endpoints ─────────────────────────────────────

@app.post("/api/jobs")
def api_create_job(
    title: str = Form(...),
    description: str = Form(...),
    required_skills: str = Form("[]"),
):
    skills = json.loads(required_skills)
    job = create_job(title, description, skills)

    # Score all existing candidates against this new job
    candidates = get_candidates()
    for c in candidates:
        score_data = compute_match_score(c.get("resume_text", ""), description)
        save_match_score(c["id"], job["id"], score_data["score"], score_data["skill_overlap"])

    return job


@app.get("/api/jobs")
def api_get_jobs():
    return get_jobs()


@app.get("/api/jobs/{job_id}")
def api_get_job(job_id: int):
    job = get_job(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return job


@app.delete("/api/jobs/{job_id}")
def api_delete_job(job_id: int):
    deleted = delete_job(job_id)
    if not deleted:
        raise HTTPException(404, "Job not found")
    return {"message": "Job deleted successfully"}


@app.get("/api/jobs/{job_id}/candidates")
def api_get_job_candidates(job_id: int):
    job = get_job(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    matches = get_matches_for_job(job_id)
    return {"job": job, "candidates": matches}


# ── Candidate Endpoints ──────────────────────────────

@app.post("/api/candidates")
async def api_upload_resume(
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(""),
    job_id: int = Form(None),
    resume: UploadFile = File(...),
):
    # Read file bytes
    file_bytes = await resume.read()
    filename = resume.filename

    # Save the file
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        f.write(file_bytes)

    # Extract text from resume
    resume_text = extract_text(filename, file_bytes)
    if not resume_text.strip():
        resume_text = f"Name: {name}, Email: {email}"

    # Extract entities
    entities = extract_entities(resume_text)

    # Create candidate record
    candidate = create_candidate(
        name=name,
        email=email,
        phone=phone or entities.get("phone", ""),
        resume_filename=filename,
        resume_text=resume_text,
        skills=entities.get("skills", []),
        education=entities.get("education", []),
        experience=entities.get("experience", []),
    )

    # Score against specific job or all existing jobs
    if job_id:
        job = get_job(job_id)
        if job:
            blind_text = blind_screen(resume_text)
            score_data = compute_match_score(blind_text, job["description"])
            save_match_score(candidate["id"], job["id"], score_data["score"], score_data["skill_overlap"])
            scores = [{"job_id": job["id"], "job_title": job["title"], **score_data}]
        else:
            scores = []
    else:
        jobs = get_jobs()
        scores = []
        for job in jobs:
            blind_text = blind_screen(resume_text)
            score_data = compute_match_score(blind_text, job["description"])
            save_match_score(candidate["id"], job["id"], score_data["score"], score_data["skill_overlap"])
            scores.append({"job_id": job["id"], "job_title": job["title"], **score_data})

    return {**candidate, "match_scores": scores}


@app.get("/api/candidates")
def api_get_candidates():
    return get_candidates()


@app.get("/api/candidates/{cid}")
def api_get_candidate(cid: int):
    c = get_candidate(cid)
    if not c:
        raise HTTPException(404, "Candidate not found")
    return c


# ── Analytics ─────────────────────────────────────────

@app.get("/api/stats")
def api_get_stats():
    return get_stats()


# ── Run Server ────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
