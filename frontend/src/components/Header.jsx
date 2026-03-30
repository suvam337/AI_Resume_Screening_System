import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, X, ArrowLeft } from 'lucide-react';
import { getCandidates, getJobs } from '../services/api';

export default function Header({ title, subtitle }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [allData, setAllData] = useState({ candidates: [], jobs: [] });
  const wrapperRef = useRef(null);

  // Load data once on mount
  useEffect(() => {
    Promise.all([
      getCandidates().catch(() => []),
      getJobs().catch(() => []),
    ]).then(([candidates, jobs]) => {
      setAllData({ candidates, jobs });
    });
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleSearch(value) {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    const q = value.toLowerCase();
    const matched = [];

    // Search candidates by name, email, skills
    allData.candidates.forEach(c => {
      const nameMatch = c.name?.toLowerCase().includes(q);
      const emailMatch = c.email?.toLowerCase().includes(q);
      const skillMatch = (c.skills || []).some(s => s.toLowerCase().includes(q));
      if (nameMatch || emailMatch || skillMatch) {
        matched.push({ type: 'candidate', id: c.id, title: c.name, sub: c.email, skills: c.skills || [] });
      }
    });

    // Search jobs by title
    allData.jobs.forEach(j => {
      if (j.title?.toLowerCase().includes(q) || j.description?.toLowerCase().includes(q)) {
        matched.push({ type: 'job', id: j.id, title: j.title, sub: `${j.candidate_count} candidates` });
      }
    });

    setResults(matched.slice(0, 8));
    setShowDropdown(true);
  }

  function handleSelect(item) {
    setShowDropdown(false);
    setQuery('');
    if (item.type === 'candidate') {
      navigate(`/dashboard/candidates/${item.id}`);
    } else {
      navigate(`/dashboard/jobs?selectJob=${item.id}`);
    }
  }

  return (
    <header className="header">
      <div className="header-left">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate(-1)}
          style={{ marginRight: 8, padding: '6px 8px', minWidth: 'unset' }}
          title="Go back"
          id="back-btn"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="header-title">{title}</h1>
          {subtitle && <p className="header-subtitle">{subtitle}</p>}
        </div>
      </div>
      <div className="header-right">
        <div className="header-search" ref={wrapperRef} style={{ position: 'relative' }}>
          <Search size={16} />
          <input
            type="text"
            placeholder="Search candidates, jobs..."
            value={query}
            onChange={e => handleSearch(e.target.value)}
            onFocus={() => query.trim() && setShowDropdown(true)}
            id="global-search"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setShowDropdown(false); }}
              style={{
                background: 'none', border: 'none', color: 'var(--text-muted)',
                cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center',
              }}
            >
              <X size={14} />
            </button>
          )}
          {showDropdown && (
            <div className="search-dropdown">
              {results.length > 0 ? results.map((r, i) => (
                <div
                  key={`${r.type}-${r.id}-${i}`}
                  className="search-result-item"
                  onClick={() => handleSelect(r)}
                >
                  <div className="search-result-badge" style={{
                    background: r.type === 'candidate' ? 'var(--accent-glow)' : 'var(--green-bg)',
                    color: r.type === 'candidate' ? 'var(--accent-primary)' : 'var(--green)',
                  }}>
                    {r.type === 'candidate' ? '👤' : '💼'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{r.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.sub}</div>
                  </div>
                  <span className="badge" style={{ fontSize: '0.65rem' }}>
                    {r.type === 'candidate' ? 'Candidate' : 'Job'}
                  </span>
                </div>
              )) : (
                <div style={{ padding: '16px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No results for "{query}"
                </div>
              )}
            </div>
          )}
        </div>
        <button className="header-icon-btn" id="notifications-btn">
          <Bell size={18} />
        </button>
        <div className="header-avatar" id="user-avatar">HR</div>
      </div>
    </header>
  );
}
