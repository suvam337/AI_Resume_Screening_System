import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus, BriefcaseBusiness, Users, X, ArrowRight, Clock,
  FileText, Trash2
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getJobs, createJob, getJobCandidates, deleteJob } from '../services/api';
import { useToast } from '../components/Toast';
import ScoreRing from '../components/ScoreRing';

export default function JobsPage() {
  const addToast = useToast();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobCandidates, setJobCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  async function loadJobs() {
    try {
      const data = await getJobs();
      setJobs(data);
      // Auto-select job from search query param
      const selectJobId = searchParams.get('selectJob');
      if (selectJobId) {
        const job = data.find(j => j.id === Number(selectJobId));
        if (job) selectJob(job);
      }
    } catch {} finally {
      setLoading(false);
    }
  }

  async function handleCreateJob(e) {
    e.preventDefault();
    if (!title || !description) {
      addToast('Please fill in the job title and description.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await createJob(title, description, skills);
      addToast('Job created and candidates scored!', 'success');
      setTitle(''); setDescription(''); setSkills([]); setShowForm(false);
      await loadJobs();
    } catch {
      addToast('Failed to create job. Is the backend running?', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  function addSkill() {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills(prev => [...prev, s]);
      setSkillInput('');
    }
  }

  async function selectJob(job) {
    setSelectedJob(job);
    setLoadingCandidates(true);
    try {
      const data = await getJobCandidates(job.id);
      setJobCandidates(data.candidates || []);
    } catch {
      setJobCandidates([]);
    } finally {
      setLoadingCandidates(false);
    }
  }

  async function handleDeleteJob(e, jobId) {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this job position? This will also remove all associated match scores.')) return;
    try {
      await deleteJob(jobId);
      addToast('Job position deleted.', 'success');
      if (selectedJob?.id === jobId) {
        setSelectedJob(null);
        setJobCandidates([]);
      }
      await loadJobs();
    } catch {
      addToast('Failed to delete job.', 'error');
    }
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title="Open Roles" subtitle="Manage job descriptions and view matched candidates" />
        <div className="page-container page-enter">

          <div className="section-header">
            <h2>{jobs.length} Position{jobs.length !== 1 ? 's' : ''}</h2>
            <button className="btn btn-primary" onClick={() => setShowForm(true)} id="create-job-btn">
              <Plus size={16} /> New Position
            </button>
          </div>

          {/* Create Job Modal/Form */}
          {showForm && (
            <div className="card" style={{ marginBottom: 24, border: '1px solid var(--border-accent)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Create New Position</h3>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleCreateJob}>
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="e.g., Senior Frontend Developer"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                    id="job-title-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Job Description *</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe the role, responsibilities, and requirements..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    required
                    rows={6}
                    id="job-description-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Required Skills</label>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="Add a skill (e.g., React)"
                      value={skillInput}
                      onChange={e => setSkillInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); }}}
                      id="skill-input"
                    />
                    <button type="button" className="btn btn-secondary" onClick={addSkill}>Add</button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {skills.map((s, i) => (
                      <span key={i} className="skill-tag" style={{ cursor: 'pointer' }}
                        onClick={() => setSkills(prev => prev.filter((_, j) => j !== i))}>
                        {s} <X size={12} />
                      </span>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting} id="submit-job-btn">
                  {submitting ? 'Creating...' : 'Create Position & Score Candidates'}
                </button>
              </form>
            </div>
          )}

          <div className="two-col-grid">
            {/* Jobs List */}
            <div>
              {jobs.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {jobs.map(job => (
                    <div
                      key={job.id}
                      className="card"
                      style={{
                        cursor: 'pointer',
                        borderColor: selectedJob?.id === job.id ? 'var(--accent-primary)' : undefined,
                      }}
                      onClick={() => selectJob(job)}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div>
                          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4 }}>
                            {job.title}
                          </h3>
                          <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                            {job.description.slice(0, 120)}...
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Users size={14} style={{ color: 'var(--text-muted)' }} />
                            <span className="badge badge-purple">{job.candidate_count}</span>
                          </div>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--red)', padding: '4px 6px', minWidth: 'unset' }}
                            onClick={(e) => handleDeleteJob(e, job.id)}
                            title="Delete this position"
                            id={`delete-job-${job.id}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
                        {(job.required_skills || []).slice(0, 5).map((s, i) => (
                          <span key={i} className="skill-tag" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>{s}</span>
                        ))}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        <Clock size={13} /> {new Date(job.created_at).toLocaleDateString()}
                      </div>
                      <Link
                        to={`/dashboard/jobs/${job.id}`}
                        className="btn btn-primary btn-sm"
                        style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}
                        onClick={e => e.stopPropagation()}
                      >
                        View Dashboard
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card">
                  <div className="empty-state">
                    <BriefcaseBusiness size={48} />
                    <h3>No positions yet</h3>
                    <p>Create your first job position to start matching candidates.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Selected Job Candidates */}
            <div>
              {selectedJob ? (
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
                    Candidates for: {selectedJob.title}
                  </h3>
                  {loadingCandidates ? (
                    <div className="card"><div className="empty-state"><p>Loading...</p></div></div>
                  ) : jobCandidates.length > 0 ? (
                    <div className="candidates-grid">
                      {jobCandidates.map((c, i) => (
                        <div key={c.candidate_id} className="candidate-card">
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, minWidth: 20 }}>
                            #{i + 1}
                          </div>
                          <div className="candidate-avatar" style={{ width: 38, height: 38, fontSize: '0.85rem' }}>
                            {c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div className="candidate-info">
                            <div className="candidate-name">{c.name}</div>
                            <div className="candidate-email">{c.email}</div>
                          </div>
                          <ScoreRing score={c.score} size={50} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="card">
                      <div className="empty-state">
                        <Users size={40} />
                        <h3>No candidates scored</h3>
                        <p>Upload resumes to see them scored against this position.</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="card">
                  <div className="empty-state">
                    <FileText size={40} />
                    <h3>Select a position</h3>
                    <p>Click on a job position to view matched candidates.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
