import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Brain, Lock, User, Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../components/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Small delay to simulate auth
    await new Promise(r => setTimeout(r, 600));

    const result = login(username, password);
    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-bg-glow" />

      <Link to="/" className="btn btn-ghost" style={{
        position: 'absolute', top: 24, left: 24, zIndex: 10,
        display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)'
      }}>
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="login-container">
        {/* Left Panel - Branding */}
        <div className="login-branding">
          <div className="login-brand-content">
            <div className="sidebar-logo" style={{ width: 56, height: 56, marginBottom: 24 }}>
              <Brain size={28} />
            </div>
            <h1 style={{
              fontSize: '2rem', fontWeight: 800, marginBottom: 12,
              background: 'var(--accent-gradient)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>
              ResumeAI
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6, maxWidth: 300 }}>
              AI-powered resume screening with NLP-driven candidate matching and bias-free scoring.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 40 }}>
              {['Smart Resume Parsing', 'Semantic Matching', 'Bias-Free Scoring'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <ShieldCheck size={16} style={{ color: 'var(--green)' }} />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="login-form-panel">
          <div className="login-form-wrapper">
            <div style={{ textAlign: 'center', marginBottom: 36 }}>
              <div className="login-lock-icon">
                <Lock size={24} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 6 }}>
                Admin Login
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Sign in to access the recruiter dashboard
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="login-error">
                  <span>{error}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Username</label>
                <div className="login-input-wrapper">
                  <User size={16} className="login-input-icon" />
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                    id="login-username"
                    style={{ paddingLeft: 40 }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="login-input-wrapper">
                  <Lock size={16} className="login-input-icon" />
                  <input
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    id="login-password"
                    style={{ paddingLeft: 40, paddingRight: 40 }}
                  />
                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading}
                style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                id="login-submit"
              >
                {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
              </button>
            </form>

            <div style={{
              marginTop: 32, padding: '14px 16px', borderRadius: 'var(--radius-sm)',
              background: 'rgba(99, 102, 241, 0.06)', border: '1px solid rgba(99, 102, 241, 0.12)',
              fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center'
            }}>
              <strong style={{ color: 'var(--text-accent)' }}>Demo credentials:</strong>{' '}
              admin / admin123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
