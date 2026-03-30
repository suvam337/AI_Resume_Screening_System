"""
NLP Pipeline for resume parsing and entity extraction.
Uses regex-based extraction as primary method, with spaCy NER as optional enhancement.
"""

import re
import os
from io import BytesIO

# PDF parsing
try:
    from pdfminer.high_level import extract_text as pdf_extract_text
    HAS_PDFMINER = True
except ImportError:
    HAS_PDFMINER = False

# DOCX parsing
try:
    from docx import Document
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False

# spaCy (optional)
try:
    import spacy
    HAS_SPACY = True
except ImportError:
    HAS_SPACY = False

nlp = None


def load_spacy_model():
    global nlp
    if HAS_SPACY and nlp is None:
        try:
            nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("spaCy model 'en_core_web_sm' not found. Using regex-only extraction.")
            nlp = None


# ── Text Extraction ───────────────────────────────────

def extract_text_from_pdf(file_bytes: bytes) -> str:
    if not HAS_PDFMINER:
        return ""
    try:
        return pdf_extract_text(BytesIO(file_bytes))
    except Exception:
        return ""


def extract_text_from_docx(file_bytes: bytes) -> str:
    if not HAS_DOCX:
        return ""
    try:
        doc = Document(BytesIO(file_bytes))
        return "\n".join([p.text for p in doc.paragraphs])
    except Exception:
        return ""


def extract_text(filename: str, file_bytes: bytes) -> str:
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(file_bytes)
    elif ext == ".txt":
        return file_bytes.decode("utf-8", errors="ignore")
    return ""


# ── Text Cleaning ────────────────────────────────────

STOP_WORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "was", "are", "were", "be", "been",
    "being", "have", "has", "had", "do", "does", "did", "will", "would",
    "could", "should", "may", "might", "shall", "can", "this", "that",
    "these", "those", "i", "me", "my", "we", "our", "you", "your", "he",
    "she", "it", "they", "them", "its", "his", "her", "their", "am",
}


def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s\+\#\.\-\/]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    words = text.split()
    words = [w for w in words if w not in STOP_WORDS and len(w) > 1]
    return " ".join(words)


# ── Entity Extraction ────────────────────────────────

TECH_SKILLS = [
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "ruby", "php", "swift", "kotlin", "scala", "r", "matlab",
    "react", "angular", "vue", "vue.js", "next.js", "node.js", "express",
    "django", "flask", "fastapi", "spring", "spring boot",
    "html", "css", "sass", "tailwind", "bootstrap",
    "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch",
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "terraform",
    "jenkins", "ci/cd", "git", "github", "gitlab",
    "machine learning", "deep learning", "nlp", "natural language processing",
    "computer vision", "tensorflow", "pytorch", "keras", "scikit-learn",
    "pandas", "numpy", "matplotlib", "data science", "data analysis",
    "data engineering", "etl", "spark", "hadoop", "airflow",
    "rest api", "graphql", "microservices", "agile", "scrum",
    "linux", "unix", "bash", "powershell",
    "figma", "sketch", "adobe xd", "ui/ux", "ui design", "ux design",
    "photoshop", "illustrator",
    "project management", "leadership", "communication", "teamwork",
    "problem solving", "critical thinking", "analytical",
    "blockchain", "solidity", "web3",
    "cybersecurity", "penetration testing", "network security",
    "devops", "site reliability", "sre",
    "tableau", "power bi", "excel", "jira", "confluence",
]

EDUCATION_KEYWORDS = [
    "bachelor", "master", "phd", "doctorate", "mba", "b.tech", "m.tech",
    "b.sc", "m.sc", "b.e", "m.e", "bca", "mca", "diploma",
    "university", "college", "institute", "school",
    "computer science", "information technology", "engineering",
    "mathematics", "physics", "statistics", "economics", "business",
]

SOFT_SKILLS = [
    "leadership", "communication", "teamwork", "problem solving",
    "critical thinking", "time management", "adaptability", "creativity",
    "collaboration", "interpersonal", "presentation", "negotiation",
    "mentoring", "decision making", "strategic thinking", "analytical",
    "attention to detail", "self-motivated", "proactive",
]


def extract_skills(text: str) -> list[str]:
    text_lower = text.lower()
    found = []

    # 1. Match from predefined skill list
    for skill in TECH_SKILLS:
        if skill.lower() in text_lower:
            found.append(skill)

    # 2. Parse skills listed under section headers like "Skills:", "Technical Skills:", etc.
    section_pattern = re.compile(
        r'(?:technical\s+)?skills?\s*(?::|;|\n)\s*(.+?)(?:\n\s*\n|\n[A-Z])',
        re.IGNORECASE | re.DOTALL
    )
    for match in section_pattern.finditer(text):
        section_text = match.group(1)
        # Split by common delimiters: comma, pipe, bullet, semicolon, newline
        raw_skills = re.split(r'[,|•●·;\n]+', section_text)
        for s in raw_skills:
            s = s.strip().strip('-').strip('–').strip('*').strip()
            # Filter: reasonable length, not a full sentence
            if s and 1 < len(s) < 40 and s.count(' ') < 5:
                found.append(s)

    # Deduplicate while preserving order, normalize casing
    seen = set()
    unique = []
    for s in found:
        key = s.lower().strip()
        if key and key not in seen:
            seen.add(key)
            # Use title case for readability except for acronyms/special strings
            display = s if any(c.isupper() for c in s[1:]) else s.title()
            unique.append(display)
    return unique


def extract_soft_skills(text: str) -> list[str]:
    text_lower = text.lower()
    found = []
    for skill in SOFT_SKILLS:
        if skill.lower() in text_lower:
            found.append(skill)
    return list(set(found))


def extract_education(text: str) -> list[str]:
    text_lower = text.lower()
    found = []
    for kw in EDUCATION_KEYWORDS:
        if kw in text_lower:
            found.append(kw)
    return list(set(found))


def extract_email(text: str) -> str:
    match = re.search(r'[\w\.\-\+]+@[\w\.\-]+\.\w+', text)
    return match.group(0) if match else ""


def extract_phone(text: str) -> str:
    match = re.search(r'[\+]?[\d\s\-\(\)]{10,15}', text)
    return match.group(0).strip() if match else ""


def extract_experience_years(text: str) -> str:
    patterns = [
        r'(\d+)\+?\s*years?\s*(?:of\s*)?(?:experience|exp)',
        r'experience\s*:?\s*(\d+)\+?\s*years?',
    ]
    for p in patterns:
        match = re.search(p, text, re.IGNORECASE)
        if match:
            return f"{match.group(1)} years"
    return ""


def extract_entities(text: str) -> dict:
    """Extract structured entities from resume text."""
    skills = extract_skills(text)
    soft_skills = extract_soft_skills(text)
    education = extract_education(text)
    email = extract_email(text)
    phone = extract_phone(text)
    experience = extract_experience_years(text)

    # Combine tech + soft skills (deduped)
    all_skills = list(skills)
    seen = {s.lower() for s in all_skills}
    for s in soft_skills:
        if s.lower() not in seen:
            all_skills.append(s.title())
            seen.add(s.lower())

    # Use spaCy for additional person-name and org extraction
    names = []
    orgs = []
    if nlp and HAS_SPACY:
        doc = nlp(text[:5000])  # limit for performance
        for ent in doc.ents:
            if ent.label_ == "PERSON" and len(names) < 3:
                names.append(ent.text)
            elif ent.label_ == "ORG" and len(orgs) < 10:
                orgs.append(ent.text)

    return {
        "skills": all_skills,
        "soft_skills": soft_skills,
        "education": education,
        "experience": [experience] if experience else [],
        "email": email,
        "phone": phone,
        "names": names,
        "organizations": orgs,
    }


# ── Blind Screening ──────────────────────────────────

def blind_screen(text: str) -> str:
    """Mask demographic indicators for bias-free scoring."""
    # Mask email
    text = re.sub(r'[\w\.\-\+]+@[\w\.\-]+\.\w+', '[EMAIL]', text)
    # Mask phone numbers
    text = re.sub(r'[\+]?[\d\s\-\(\)]{10,15}', '[PHONE]', text)
    # Mask common name patterns at the start
    lines = text.split('\n')
    if lines and len(lines[0].split()) <= 4:
        lines[0] = '[NAME]'
    # Mask age patterns
    text = '\n'.join(lines)
    text = re.sub(r'\b\d{1,2}\s*years?\s*old\b', '[AGE]', text, flags=re.IGNORECASE)
    # Mask dates of birth
    text = re.sub(r'(?:date\s*of\s*birth|dob)\s*:?\s*[\d\/\-\.]+', '[DOB]', text, flags=re.IGNORECASE)
    return text
