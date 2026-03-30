import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Upload, FileText, CheckCircle, User, Mail, Phone,
  ArrowRight, Loader, BriefcaseBusiness
} from 'lucide-react';
import { uploadResume, getJob } from '../services/api';
import { useToast } from '../components/Toast';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export default function UploadPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  const addToast = useToast();
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [result, setResult] = useState(null);
  const [jobTitle, setJobTitle] = useState('');

  useEffect(() => {
    if (jobId) {
      getJob(jobId).then(j => setJobTitle(j.title)).catch(() => {});
    }
  }, [jobId]);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    multiple: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !name || !email) {
      addToast('Please fill in all required fields and upload a resume.', 'error');
      return;
    }

    setUploading(true);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) { clearInterval(progressInterval); return 90; }
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      const data = await uploadResume(name, email, phone, file, jobId);
      clearInterval(progressInterval);
      setProgress(100);
      setResult(data);
      setTimeout(() => setSuccess(true), 500);
      addToast('Resume uploaded and analyzed successfully!', 'success');
    } catch (err) {
      clearInterval(progressInterval);
      setProgress(0);
      addToast('Failed to upload resume. Please check that the backend is running.', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (success && result) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ maxWidth: 600, width: '100%', textAlign: 'center' }}>
          <div className="success-check">
            <CheckCircle size={36} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
            Resume Analyzed Successfully!
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
            Your resume has been parsed and scored against all active positions.
          </p>

          <div className="card" style={{ textAlign: 'left', marginBottom: 24 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>
              Extracted Information
            </h3>
            <div style={{ marginBottom: 16 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Skills Identified
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {(result.skills || []).length > 0 ? result.skills.map((s, i) => (
                  <span key={i} className="skill-tag">{s}</span>
                )) : (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No specific skills extracted (try uploading a more detailed resume)
                  </span>
                )}
              </div>
            </div>
            {result.match_scores && result.match_scores.length > 0 && (
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Match Scores
                </span>
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {result.match_scores.map((ms, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.9rem' }}>{ms.job_title}</span>
                      <span className={`badge ${ms.score >= 80 ? 'badge-green' : ms.score >= 60 ? 'badge-yellow' : 'badge-red'}`}>
                        {Math.round(ms.score)}% Match
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 24 }}>
            Thank you for your application. Our team will review your profile shortly.
          </p>
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/')}
            id="back-home-btn"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '24px' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')} style={{ marginBottom: 24 }}>
          ← Back to Home
        </button>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 6 }}>Upload Resume</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: jobTitle ? 16 : 32 }}>Submit your resume for AI-powered analysis</p>
        {jobTitle && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px',
            background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.2)',
            borderRadius: 'var(--radius-sm)', marginBottom: 32, fontSize: '0.9rem'
          }}>
            <BriefcaseBusiness size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
            <span>Applying for: <strong style={{ color: 'var(--text-accent)' }}>{jobTitle}</strong></span>
          </div>
        )}
            <form onSubmit={handleSubmit}>
              {/* File Upload */}
              <div style={{ marginBottom: 32 }}>
                <div
                  {...getRootProps()}
                  className={`dropzone ${isDragActive ? 'active' : ''} ${file ? 'active' : ''}`}
                  id="resume-dropzone"
                >
                  <input {...getInputProps()} id="resume-file-input" />
                  <div className="dropzone-icon">
                    {file ? <FileText size={32} /> : <Upload size={32} />}
                  </div>
                  {file ? (
                    <>
                      <div className="dropzone-title">{file.name}</div>
                      <div className="dropzone-subtitle">
                        {(file.size / 1024).toFixed(1)} KB — Click or drop to replace
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="dropzone-title">
                        {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                      </div>
                      <div className="dropzone-subtitle">
                        or click to browse from your computer
                      </div>
                      <div className="dropzone-formats">
                        <span className="dropzone-format">PDF</span>
                        <span className="dropzone-format">DOCX</span>
                        <span className="dropzone-format">TXT</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Personal Info */}
              <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <User size={18} style={{ color: 'var(--accent-primary)' }} />
                  Personal Information
                </h3>

                <div className="two-col-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="John Doe"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      required
                      id="candidate-name-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      className="form-input"
                      type="email"
                      placeholder="john@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      id="candidate-email-input"
                    />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Phone (optional)</label>
                  <input
                    className="form-input"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    id="candidate-phone-input"
                  />
                </div>
              </div>

              {/* Progress & Submit */}
              {uploading && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Analyzing resume...</span>
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{Math.round(progress)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={uploading}
                style={{ width: '100%', justifyContent: 'center' }}
                id="submit-resume-btn"
              >
                {uploading ? (
                  <><Loader size={18} className="spin" /> Analyzing...</>
                ) : (
                  <><Upload size={18} /> Submit Resume</>
                )}
              </button>
            </form>
          </div>
        </div>
  );
}
