import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Search, Filter, Clock, ArrowRight, Eye
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getCandidates } from '../services/api';

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await getCandidates();
        setCandidates(data);
      } catch {} finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    (c.skills || []).some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title="All Candidates" subtitle="Browse and search through all submitted resumes" />
        <div className="page-container page-enter">

          {/* Search & Filter Bar */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            <div className="header-search" style={{ flex: 1, maxWidth: 400 }}>
              <Search size={16} />
              <input
                type="text"
                placeholder="Search by name, email, or skill..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                id="candidates-search"
              />
            </div>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {filtered.length} candidate{filtered.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Candidates Table */}
          {filtered.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Skills</th>
                    <th>Experience</th>
                    <th>Uploaded</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div className="candidate-avatar" style={{ width: 36, height: 36, fontSize: '0.8rem' }}>
                            {c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.name}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 300 }}>
                          {(c.skills || []).slice(0, 4).map((s, i) => (
                            <span key={i} className="skill-tag" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>{s}</span>
                          ))}
                          {(c.skills || []).length > 4 && (
                            <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                              +{c.skills.length - 4}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {(c.experience || []).length > 0 ? c.experience[0] : '—'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          <Clock size={13} />
                          {new Date(c.uploaded_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <Link to={`/dashboard/candidates/${c.id}`} className="btn btn-ghost btn-sm">
                          <Eye size={14} /> View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <Users size={48} />
                <h3>{search ? 'No matches found' : 'No candidates yet'}</h3>
                <p>{search ? 'Try adjusting your search terms.' : 'Upload resumes to see candidates here.'}</p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
