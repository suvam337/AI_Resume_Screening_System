import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { TrendingUp, Users, BriefcaseBusiness, Award } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getStats } from '../services/api';

const COLORS = ['#6366f1','#8b5cf6','#10b981','#f59e0b','#3b82f6','#ef4444','#ec4899','#14b8a6'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  useEffect(() => { getStats().then(setStats).catch(() => {}); }, []);

  const chartData = stats ? Object.entries(stats.score_distribution).map(([range,count]) => ({range,count})) : [];
  const skillPie = (stats?.top_skills || []).slice(0,6).map((s,i) => ({name:s.skill,value:s.count,fill:COLORS[i%COLORS.length]}));

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title="Analytics" subtitle="Insights across your hiring pipeline" />
        <div className="page-container page-enter">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon purple"><Users size={22}/></div>
              <div className="stat-info"><div className="stat-label">Total Candidates</div><div className="stat-value">{stats?.total_candidates??0}</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue"><BriefcaseBusiness size={22}/></div>
              <div className="stat-info"><div className="stat-label">Open Positions</div><div className="stat-value">{stats?.total_jobs??0}</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><TrendingUp size={22}/></div>
              <div className="stat-info"><div className="stat-label">Avg Score</div><div className="stat-value">{stats?.avg_score??0}%</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow"><Award size={22}/></div>
              <div className="stat-info"><div className="stat-label">Top Skill</div><div className="stat-value" style={{fontSize:'1.1rem'}}>{stats?.top_skills?.[0]?.skill??'—'}</div></div>
            </div>
          </div>
          <div className="two-col-grid">
            <div className="card">
              <h3 style={{fontSize:'1rem',fontWeight:600,marginBottom:20}}>Score Distribution</h3>
              {chartData.some(d=>d.count>0) ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                    <XAxis dataKey="range" tick={{fill:'var(--text-muted)',fontSize:12}} axisLine={{stroke:'var(--border)'}}/>
                    <YAxis tick={{fill:'var(--text-muted)',fontSize:12}} axisLine={{stroke:'var(--border)'}} allowDecimals={false}/>
                    <Tooltip contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text-primary)'}}/>
                    <Bar dataKey="count" radius={[6,6,0,0]}>{chartData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <div className="empty-state" style={{padding:'40px 20px'}}><p>No data yet</p></div>}
            </div>
            <div className="card">
              <h3 style={{fontSize:'1rem',fontWeight:600,marginBottom:20}}>Skill Distribution</h3>
              {skillPie.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart><Pie data={skillPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({name})=>name}>
                      {skillPie.map((entry,i)=><Cell key={i} fill={entry.fill}/>)}</Pie>
                      <Tooltip contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text-primary)'}}/>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:12,justifyContent:'center'}}>
                    {skillPie.map((s,i)=><span key={i} style={{display:'flex',alignItems:'center',gap:4,fontSize:'0.78rem',color:'var(--text-secondary)'}}>
                      <span style={{width:8,height:8,borderRadius:'50%',background:s.fill,display:'inline-block'}}/> {s.name}
                    </span>)}
                  </div>
                </>
              ) : <div className="empty-state" style={{padding:'40px 20px'}}><p>No data yet</p></div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
