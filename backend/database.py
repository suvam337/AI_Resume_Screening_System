import sqlite3
import os
import json
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "screening.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.executescript("""
        CREATE TABLE IF NOT EXISTS jobs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            required_skills TEXT DEFAULT '[]',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS candidates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT DEFAULT '',
            resume_filename TEXT NOT NULL,
            resume_text TEXT DEFAULT '',
            skills TEXT DEFAULT '[]',
            education TEXT DEFAULT '[]',
            experience TEXT DEFAULT '[]',
            uploaded_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS match_scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            candidate_id INTEGER NOT NULL,
            job_id INTEGER NOT NULL,
            score REAL NOT NULL,
            skill_overlap TEXT DEFAULT '[]',
            scored_at TEXT NOT NULL,
            FOREIGN KEY (candidate_id) REFERENCES candidates(id),
            FOREIGN KEY (job_id) REFERENCES jobs(id),
            UNIQUE(candidate_id, job_id)
        );
    """)
    conn.commit()
    conn.close()


# ── Job CRUD ──────────────────────────────────────────

def create_job(title: str, description: str, required_skills: list[str]) -> dict:
    conn = get_connection()
    now = datetime.utcnow().isoformat()
    cursor = conn.execute(
        "INSERT INTO jobs (title, description, required_skills, created_at) VALUES (?, ?, ?, ?)",
        (title, description, json.dumps(required_skills), now)
    )
    job_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return {"id": job_id, "title": title, "description": description,
            "required_skills": required_skills, "created_at": now}


def get_jobs() -> list[dict]:
    conn = get_connection()
    rows = conn.execute("SELECT * FROM jobs ORDER BY created_at DESC").fetchall()
    conn.close()
    jobs = []
    for r in rows:
        j = dict(r)
        j["required_skills"] = json.loads(j["required_skills"])
        # Count candidates matched to this job
        conn2 = get_connection()
        count = conn2.execute(
            "SELECT COUNT(*) as c FROM match_scores WHERE job_id=?", (j["id"],)
        ).fetchone()["c"]
        conn2.close()
        j["candidate_count"] = count
        jobs.append(j)
    return jobs


def get_job(job_id: int) -> dict | None:
    conn = get_connection()
    row = conn.execute("SELECT * FROM jobs WHERE id=?", (job_id,)).fetchone()
    conn.close()
    if row:
        j = dict(row)
        j["required_skills"] = json.loads(j["required_skills"])
        return j
    return None


def delete_job(job_id: int) -> bool:
    conn = get_connection()
    conn.execute("DELETE FROM match_scores WHERE job_id=?", (job_id,))
    result = conn.execute("DELETE FROM jobs WHERE id=?", (job_id,))
    conn.commit()
    deleted = result.rowcount > 0
    conn.close()
    return deleted


# ── Candidate CRUD ────────────────────────────────────

def create_candidate(name: str, email: str, phone: str, resume_filename: str,
                     resume_text: str, skills: list, education: list,
                     experience: list) -> dict:
    conn = get_connection()
    now = datetime.utcnow().isoformat()
    cursor = conn.execute(
        """INSERT INTO candidates
           (name, email, phone, resume_filename, resume_text, skills, education, experience, uploaded_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (name, email, phone, resume_filename, resume_text,
         json.dumps(skills), json.dumps(education), json.dumps(experience), now)
    )
    cid = cursor.lastrowid
    conn.commit()
    conn.close()
    return {"id": cid, "name": name, "email": email, "phone": phone,
            "resume_filename": resume_filename, "skills": skills,
            "education": education, "experience": experience, "uploaded_at": now}


def get_candidates() -> list[dict]:
    conn = get_connection()
    rows = conn.execute("SELECT * FROM candidates ORDER BY uploaded_at DESC").fetchall()
    conn.close()
    result = []
    for r in rows:
        c = dict(r)
        c["skills"] = json.loads(c["skills"])
        c["education"] = json.loads(c["education"])
        c["experience"] = json.loads(c["experience"])
        result.append(c)
    return result


def get_candidate(cid: int) -> dict | None:
    conn = get_connection()
    row = conn.execute("SELECT * FROM candidates WHERE id=?", (cid,)).fetchone()
    conn.close()
    if row:
        c = dict(row)
        c["skills"] = json.loads(c["skills"])
        c["education"] = json.loads(c["education"])
        c["experience"] = json.loads(c["experience"])
        return c
    return None


# ── Match Scores ──────────────────────────────────────

def save_match_score(candidate_id: int, job_id: int, score: float, skill_overlap: list):
    conn = get_connection()
    now = datetime.utcnow().isoformat()
    conn.execute(
        """INSERT OR REPLACE INTO match_scores
           (candidate_id, job_id, score, skill_overlap, scored_at)
           VALUES (?, ?, ?, ?, ?)""",
        (candidate_id, job_id, score, json.dumps(skill_overlap), now)
    )
    conn.commit()
    conn.close()


def get_matches_for_job(job_id: int) -> list[dict]:
    conn = get_connection()
    rows = conn.execute("""
        SELECT ms.*, c.name, c.email, c.skills, c.education, c.experience,
               c.resume_filename, c.uploaded_at as candidate_uploaded_at
        FROM match_scores ms
        JOIN candidates c ON c.id = ms.candidate_id
        WHERE ms.job_id = ?
        ORDER BY ms.score DESC
    """, (job_id,)).fetchall()
    conn.close()
    result = []
    for r in rows:
        m = dict(r)
        m["skills"] = json.loads(m["skills"])
        m["education"] = json.loads(m["education"])
        m["experience"] = json.loads(m["experience"])
        m["skill_overlap"] = json.loads(m["skill_overlap"])
        result.append(m)
    return result


def get_stats() -> dict:
    conn = get_connection()
    total_candidates = conn.execute("SELECT COUNT(*) as c FROM candidates").fetchone()["c"]
    total_jobs = conn.execute("SELECT COUNT(*) as c FROM jobs").fetchone()["c"]
    avg_score_row = conn.execute("SELECT AVG(score) as avg FROM match_scores").fetchone()
    avg_score = round(avg_score_row["avg"], 1) if avg_score_row["avg"] else 0

    # Top skills across all candidates
    rows = conn.execute("SELECT skills FROM candidates").fetchall()
    skill_counts = {}
    for r in rows:
        for s in json.loads(r["skills"]):
            skill_counts[s] = skill_counts.get(s, 0) + 1
    top_skills = sorted(skill_counts.items(), key=lambda x: -x[1])[:10]

    # Score distribution
    score_dist = {"90-100": 0, "80-89": 0, "70-79": 0, "60-69": 0, "50-59": 0, "0-49": 0}
    score_rows = conn.execute("SELECT score FROM match_scores").fetchall()
    for sr in score_rows:
        s = sr["score"]
        if s >= 90: score_dist["90-100"] += 1
        elif s >= 80: score_dist["80-89"] += 1
        elif s >= 70: score_dist["70-79"] += 1
        elif s >= 60: score_dist["60-69"] += 1
        elif s >= 50: score_dist["50-59"] += 1
        else: score_dist["0-49"] += 1

    conn.close()
    return {
        "total_candidates": total_candidates,
        "total_jobs": total_jobs,
        "avg_score": avg_score,
        "top_skills": [{"skill": s, "count": c} for s, c in top_skills],
        "score_distribution": score_dist
    }
