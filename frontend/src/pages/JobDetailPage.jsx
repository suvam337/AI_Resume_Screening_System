import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BriefcaseBusiness, Users, Clock, Award, TrendingUp,
  FileText, ArrowLeft, User, Mail, BarChart3
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ScoreRing from '../components/ScoreRing';
import { getJob, getJobCandidates } from '../services/api';

export default function JobDetailPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const jobData = await getJob(jobId);
        setJob(jobData);
        const matchData = await getJobCandidates(jobId);
        const sorted = (matchData.candidates || []).sort((a, b) => (b.score || 0) - (a.score || 0));
        setCandidates(sorted);
      } catch {} finally {
        setLoading(false);
      }
    }
    load();
  }, [jobId]);

  if (loading) {
    return (
      <div className="app-layout"><Sidebar /><div className="main-content">
        <Header title="Loading..." />
        <div className="page-container"><div className="skeleton" style={{ width: '100%', height: 200 }} /></div>
      </div></div>
    );
  }

  if (!job) {
    return (
      <div className="app-layout"><Sidebar /><div className="main-content">
        <Header title="Not Found" />
        <div className="page-container"><div className="card empty-state"><h3>Job not found</h3>
          <Link to="/dashboard/jobs" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Jobs</Link>
        </div></div>
      </div></div>
    );
  }

  // Stats
  const totalCandidates = candidates.length;
  const avgScore = totalCandidates > 0
    ? Math.round(candidates.reduce((sum, c) => sum + (c.score || 0), 0) / totalCandidates)
    : 0;
  const topScore = totalCandidates > 0
    ? Math.round(Math.max(...candidates.map(c => c.score || 0)))
    : 0;
  const highMatches = candidates.filter(c => (c.score || 0) >= 80).length;
  const medMatches = candidates.filter(c => (c.score || 0) >= 60 && (c.score || 0) < 80).length;
  const lowMatches = candidates.filter(c => (c.score || 0) < 60).length;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title={job.title} subtitle="Job Position Dashboard" />
        <div className="page-container page-enter">
          <Link to="/dashboard/jobs" className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }}>
            <ArrowLeft size={16} /> Back to Jobs
          </Link>

          {/* ── Job Info Card ─────────────────── */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-glow)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', flexShrink: 0
              }}>
                <BriefcaseBusiness size={22} style={{ color: 'var(--accent-primary)' }} />
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 6 }}>{job.title}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                  {job.description}
                </p>
                {(job.required_skills || []).length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                    {job.required_skills.map((s, i) => (
                      <span key={i} className="skill-tag">{s}</span>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 16, marginTop: 14, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={13} /> Posted {new Date(job.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Stats Cards ───────────────────── */}
          <div className="stats-grid" style={{ marginBottom: 28 }}>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--accent-glow)' }}>
                <Users size={20} style={{ color: 'var(--accent-primary)' }} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{totalCandidates}</span>
                <span className="stat-label">Total Applicants</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--blue-bg)' }}>
                <TrendingUp size={20} style={{ color: 'var(--blue)' }} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{avgScore}%</span>
                <span className="stat-label">Average Score</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--green-bg)' }}>
                <Award size={20} style={{ color: 'var(--green)' }} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{topScore}%</span>
                <span className="stat-label">Top Score</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--yellow-bg)' }}>
                <BarChart3 size={20} style={{ color: 'var(--yellow)' }} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{highMatches}</span>
                <span className="stat-label">High Matches (80%+)</span>
              </div>
            </div>
          </div>

          {/* ── Score Distribution ─────────────── */}
          {totalCandidates > 0 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <BarChart3 size={18} style={{ color: 'var(--accent-primary)' }} /> Score Distribution
              </h3>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', height: 120 }}>
                {[
                  { label: 'High (80-100%)', count: highMatches, color: 'var(--green)', bg: 'var(--green-bg)' },
                  { label: 'Medium (60-79%)', count: medMatches, color: 'var(--yellow)', bg: 'var(--yellow-bg)' },
                  { label: 'Low (0-59%)', count: lowMatches, color: 'var(--red)', bg: 'var(--red-bg)' },
                ].map((seg, i) => {
                  const maxCount = Math.max(highMatches, medMatches, lowMatches, 1);
                  const height = Math.max((seg.count / maxCount) * 80, 4);
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: 700, color: seg.color }}>{seg.count}</span>
                      <div style={{
                        width: '100%', height, maxWidth: 80,
                        background: seg.bg, borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${seg.color}`, transition: 'height 0.5s ease',
                      }} />
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center' }}>{seg.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Candidate Rankings ─────────────── */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} style={{ color: 'var(--accent-primary)' }} /> Candidate Rankings
            </h3>
            {candidates.length > 0 ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Candidate</th>
                      <th>Email</th>
                      <th>Match Score</th>
                      <th>Profile</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidates.map((c, i) => {
                      const score = Math.round(c.score || 0);
                      const cName = c.name || c.candidate_name || 'Unknown';
                      const cEmail = c.email || c.candidate_email || '—';
                      const cId = c.candidate_id || c.id;
                      const initials = cName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                      return (
                        <tr key={cId || i}>
                          <td>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                              width: 28, height: 28, borderRadius: '50%', fontSize: '0.78rem', fontWeight: 700,
                              background: i === 0 ? 'var(--green-bg)' : i === 1 ? 'var(--blue-bg)' : i === 2 ? 'var(--yellow-bg)' : 'var(--bg-input)',
                              color: i === 0 ? 'var(--green)' : i === 1 ? 'var(--blue)' : i === 2 ? 'var(--yellow)' : 'var(--text-muted)',
                            }}>
                              #{i + 1}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{
                                width: 32, height: 32, borderRadius: '50%',
                                background: 'var(--accent-gradient)', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.7rem', fontWeight: 700, color: 'white',
                              }}>
                                {initials}
                              </div>
                              <span style={{ fontWeight: 600 }}>{cName}</span>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{cEmail}</td>
                          <td><ScoreRing score={score} size={44} /></td>
                          <td>
                            <Link to={`/dashboard/candidates/${cId}`} className="btn btn-ghost btn-sm">
                              View <FileText size={14} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <Users size={40} style={{ opacity: 0.15, marginBottom: 12 }} />
                <h3 style={{ fontSize: '1rem' }}>No applicants yet</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Candidates will appear here when they apply for this position.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
