import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, BriefcaseBusiness, TrendingUp, Award,
  ArrowRight, Clock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ScoreRing from '../components/ScoreRing';
import { getStats, getCandidates, getJobs } from '../services/api';

const CHART_COLORS = ['#10b981', '#34d399', '#6366f1', '#f59e0b', '#f97316', '#ef4444'];

export default function DashboardHome() {
  const [stats, setStats] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, c, j] = await Promise.all([getStats(), getCandidates(), getJobs()]);
        setStats(s);
        setCandidates(c);
        setJobs(j);
      } catch {
        // Backend may not be running
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const chartData = stats ? Object.entries(stats.score_distribution).map(([range, count]) => ({
    range, count
  })) : [];

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title="Dashboard" subtitle="Overview of your recruitment pipeline" />
        <div className="page-container page-enter">

          {/* Stat Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon purple"><Users size={22} /></div>
              <div className="stat-info">
                <div className="stat-label">Total Candidates</div>
                <div className="stat-value">{stats?.total_candidates ?? 0}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue"><BriefcaseBusiness size={22} /></div>
              <div className="stat-info">
                <div className="stat-label">Open Positions</div>
                <div className="stat-value">{stats?.total_jobs ?? 0}</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><TrendingUp size={22} /></div>
              <div className="stat-info">
                <div className="stat-label">Avg Match Score</div>
                <div className="stat-value">{stats?.avg_score ?? 0}%</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow"><Award size={22} /></div>
              <div className="stat-info">
                <div className="stat-label">Top Skill</div>
                <div className="stat-value" style={{ fontSize: '1.1rem' }}>
                  {stats?.top_skills?.[0]?.skill ?? '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="two-col-grid">
            {/* Score Distribution Chart */}
            <div className="card">
              <div className="section-header">
                <h2>Score Distribution</h2>
              </div>
              {chartData.length > 0 && chartData.some(d => d.count > 0) ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={chartData} barRadius={[6, 6, 0, 0]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="range"
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      axisLine={{ stroke: 'var(--border)' }}
                    />
                    <YAxis
                      tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                      axisLine={{ stroke: 'var(--border)' }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        color: 'var(--text-primary)',
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: '40px 20px' }}>
                  <p>No score data yet. Upload resumes and create jobs to see analytics.</p>
                </div>
              )}
            </div>

            {/* Top Skills */}
            <div className="card">
              <div className="section-header">
                <h2>Top Skills</h2>
              </div>
              {stats?.top_skills?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {stats.top_skills.slice(0, 8).map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: '0.85rem', flex: 1 }}>{s.skill}</span>
                      <div className="score-bar" style={{ width: 120 }}>
                        <div
                          className="score-bar-fill"
                          style={{ width: `${(s.count / (stats.top_skills[0]?.count || 1)) * 100}%` }}
                        />
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', minWidth: 24, textAlign: 'right' }}>
                        {s.count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '40px 20px' }}>
                  <p>No skills data yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Candidates */}
          <div style={{ marginTop: 32 }}>
            <div className="section-header">
              <h2>Recent Candidates</h2>
              <Link to="/dashboard/candidates" className="btn btn-ghost btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            {candidates.length > 0 ? (
              <div className="candidates-grid">
                {candidates.slice(0, 5).map(c => (
                  <div key={c.id} className="candidate-card">
                    <div className="candidate-avatar">
                      {c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="candidate-info">
                      <div className="candidate-name">{c.name}</div>
                      <div className="candidate-email">{c.email}</div>
                    </div>
                    <div className="candidate-skills">
                      {(c.skills || []).slice(0, 3).map((s, i) => (
                        <span key={i} className="skill-tag" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>{s}</span>
                      ))}
                      {(c.skills || []).length > 3 && (
                        <span className="badge badge-purple">+{c.skills.length - 3}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                      <Clock size={14} />
                      {new Date(c.uploaded_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="card">
                <div className="empty-state">
                  <Users size={48} />
                  <h3>No candidates yet</h3>
                  <p>Upload resumes to see candidates appear here.</p>
                  <Link to="/upload" className="btn btn-primary" style={{ marginTop: 16 }}>
                    Upload First Resume
                  </Link>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
