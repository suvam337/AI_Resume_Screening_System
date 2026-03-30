import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain, FileSearch, BarChart3, Shield, Zap, Target,
  ArrowRight, Sparkles, BriefcaseBusiness, MapPin, Clock, Users
} from 'lucide-react';
import { getJobs } from '../services/api';

const features = [
  {
    icon: <FileSearch size={24} />,
    title: 'Smart Resume Parsing',
    desc: 'Automatically extract skills, experience, and education from PDF and DOCX files using advanced NLP.',
    color: 'rgba(99, 102, 241, 0.12)',
    iconColor: 'var(--accent-primary)',
  },
  {
    icon: <Target size={24} />,
    title: 'Semantic Matching',
    desc: 'Go beyond keyword matching. Our AI understands that "React.js" and "Frontend Development" are related concepts.',
    color: 'var(--green-bg)',
    iconColor: 'var(--green)',
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'Match Score Analytics',
    desc: 'Get detailed percentage match scores and skill overlap breakdowns for every candidate-job pair.',
    color: 'var(--yellow-bg)',
    iconColor: 'var(--yellow)',
  },
  {
    icon: <Shield size={24} />,
    title: 'Bias-Free Screening',
    desc: 'Built-in blind screening masks names, ages, and demographics before scoring for fair evaluation.',
    color: 'var(--blue-bg)',
    iconColor: 'var(--blue)',
  },
  {
    icon: <Zap size={24} />,
    title: 'Instant Ranking',
    desc: 'Automatically rank all candidates the moment a new job description is submitted. No manual work required.',
    color: 'rgba(236, 72, 153, 0.1)',
    iconColor: '#ec4899',
  },
  {
    icon: <Sparkles size={24} />,
    title: 'Skill Extraction',
    desc: 'Identifies technical skills, soft skills, education level, and years of experience from unstructured resumes.',
    color: 'rgba(168, 85, 247, 0.1)',
    iconColor: '#a855f7',
  },
];

export default function LandingPage() {
  const [jobs, setJobs] = useState([]);
  const [expandedJob, setExpandedJob] = useState(null);

  useEffect(() => {
    getJobs().then(setJobs).catch(() => {});
  }, []);

  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <div className="sidebar-logo">
            <Brain size={22} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>
            <span style={{ background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ResumeAI
            </span>
          </span>
        </div>
        <div className="landing-nav-links">
          <Link to="/login" className="btn btn-primary" id="nav-dashboard-btn">
            Recruiter Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-badge">
          <Sparkles size={14} />
          AI-Powered Resume Screening
        </div>
        <h1>
          Hire Smarter with<br />
          <span>AI-Driven Insights</span>
        </h1>
        <p>
          Stop manually reviewing thousands of resumes. Our NLP engine parses,
          understands, and ranks candidates in seconds — fairly and accurately.
        </p>
      </section>

      {/* ── Current Openings ──────────────────────────── */}
      <section className="openings-section">
        <div className="openings-header">
          <div>
            <h2>Current Openings</h2>
            <p>Explore our active job positions and apply today</p>
          </div>
          {jobs.length > 0 && (
            <div className="openings-count">
              <BriefcaseBusiness size={18} />
              <span><strong>{jobs.length}</strong> {jobs.length === 1 ? 'Vacancy' : 'Vacancies'}</span>
            </div>
          )}
        </div>

        {jobs.length > 0 ? (
          <div className="openings-grid">
            {jobs.map((job, i) => (
              <div
                className="opening-card"
                key={job.id}
                style={{ animationDelay: `${i * 0.08}s` }}
                onDoubleClick={() => setExpandedJob(expandedJob === job.id ? null : job.id)}
              >
                <div className="opening-card-top">
                  <div className="opening-icon">
                    <BriefcaseBusiness size={20} />
                  </div>
                  <div className="opening-badge">
                    <span className="badge badge-green">Open</span>
                  </div>
                </div>
                <h3 className="opening-title">{job.title}</h3>
                {expandedJob === job.id && (
                  <p className="opening-desc" style={{ whiteSpace: 'pre-wrap' }}>
                    {job.description}
                  </p>
                )}
                {expandedJob !== job.id && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 12, fontStyle: 'italic' }}>
                    Double-click to view description
                  </p>
                )}
                {(job.required_skills || []).length > 0 && (
                  <div className="opening-skills">
                    {job.required_skills.slice(0, 4).map((s, j) => (
                      <span key={j} className="skill-tag">{s}</span>
                    ))}
                    {job.required_skills.length > 4 && (
                      <span className="badge badge-purple">+{job.required_skills.length - 4}</span>
                    )}
                  </div>
                )}
                <div className="opening-meta">
                  <span><Users size={14} /> {job.candidate_count} Applicant{job.candidate_count !== 1 ? 's' : ''}</span>
                  <span><Clock size={14} /> {new Date(job.created_at).toLocaleDateString()}</span>
                </div>
                <Link to={`/upload?jobId=${job.id}`} className="btn btn-primary opening-apply-btn" id={`apply-job-${job.id}`}>
                  Apply Now <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="openings-empty">
            <BriefcaseBusiness size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
            <h3>No open positions right now</h3>
            <p>Check back soon — new roles are posted regularly.</p>
          </div>
        )}
      </section>

      <section className="features-section">
        <h2>How It Works</h2>
        <p>A powerful NLP pipeline that transforms how you evaluate talent.</p>

        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              <div
                className="feature-icon"
                style={{ background: f.color, color: f.iconColor }}
              >
                {f.icon}
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer style={{
        textAlign: 'center',
        padding: '40px',
        borderTop: '1px solid var(--border)',
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        <p>© 2026 ResumeAI — AI Resume Screening System</p>
      </footer>
    </div>
  );
}

function Upload(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
