"""
Resume-to-JD scoring engine using TF-IDF vectorization and cosine similarity.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from nlp_pipeline import clean_text, extract_skills


def compute_match_score(resume_text: str, jd_text: str) -> dict:
    """
    Compute a match score between a resume and a job description.
    Returns a dict with overall score and skill overlap details.
    """
    # Clean both texts
    clean_resume = clean_text(resume_text)
    clean_jd = clean_text(jd_text)

    if not clean_resume or not clean_jd:
        return {"score": 0.0, "skill_overlap": [], "tfidf_score": 0.0, "skill_score": 0.0}

    # ── TF-IDF Cosine Similarity ──────────────────────
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    try:
        tfidf_matrix = vectorizer.fit_transform([clean_resume, clean_jd])
        tfidf_score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
    except ValueError:
        tfidf_score = 0.0

    # ── Skill Overlap Score ───────────────────────────
    resume_skills = set(s.lower() for s in extract_skills(resume_text))
    jd_skills = set(s.lower() for s in extract_skills(jd_text))

    if jd_skills:
        overlap = resume_skills & jd_skills
        skill_score = len(overlap) / len(jd_skills)
        skill_overlap = list(overlap)
    else:
        skill_score = 0.0
        skill_overlap = []

    # ── Combined Score (weighted) ─────────────────────
    # 60% semantic similarity + 40% skill match
    combined = (tfidf_score * 0.6 + skill_score * 0.4) * 100
    combined = min(round(combined, 1), 99.9)  # Cap below 100

    return {
        "score": combined,
        "skill_overlap": skill_overlap,
        "tfidf_score": round(tfidf_score * 100, 1),
        "skill_score": round(skill_score * 100, 1),
    }


def rank_candidates(candidates: list[dict], jd_text: str) -> list[dict]:
    """Score and rank a list of candidates against a job description."""
    results = []
    for c in candidates:
        score_data = compute_match_score(c.get("resume_text", ""), jd_text)
        results.append({**c, **score_data})
    results.sort(key=lambda x: x["score"], reverse=True)
    return results
