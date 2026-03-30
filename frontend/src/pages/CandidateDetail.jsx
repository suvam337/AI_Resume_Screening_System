import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, FileText, GraduationCap, Briefcase, Code, Clock } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getCandidate } from '../services/api';

export default function CandidateDetail() {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try { setCandidate(await getCandidate(id)); }
      catch {} finally { setLoading(false); }
    }
    load();
  }, [id]);

  if (loading) {
    return (<div className="app-layout"><Sidebar /><div className="main-content">
      <Header title="Loading..." /><div className="page-container"><div className="skeleton" style={{width:'100%',height:200}}/></div></div></div>);
  }
  if (!candidate) {
    return (<div className="app-layout"><Sidebar /><div className="main-content">
      <Header title="Not Found" /><div className="page-container"><div className="card empty-state"><h3>Candidate not found</h3>
      <Link to="/dashboard/candidates" className="btn btn-primary" style={{marginTop:16}}>Back</Link></div></div></div></div>);
  }

  const initials = candidate.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title="Candidate Profile" subtitle={candidate.name} />
        <div className="page-container page-enter">
          <Link to="/dashboard/candidates" className="btn btn-ghost btn-sm" style={{marginBottom:24}}>
            <ArrowLeft size={16}/> Back
          </Link>
          <div className="detail-header">
            <div className="detail-avatar">{initials}</div>
            <div className="detail-info">
              <h1>{candidate.name}</h1>
              <div className="detail-meta">
                <span><Mail size={14}/> {candidate.email}</span>
                {candidate.phone && <span><Phone size={14}/> {candidate.phone}</span>}
                <span><Clock size={14}/> {new Date(candidate.uploaded_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <div className="two-col-grid">
            <div className="card">
              <h3 style={{display:'flex',alignItems:'center',gap:8,fontSize:'1rem',fontWeight:600,marginBottom:16}}>
                <Code size={18} style={{color:'var(--accent-primary)'}}/> Technical Skills
              </h3>
              <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
                {(candidate.skills||[]).length > 0 ? candidate.skills.map((s,i) => (
                  <span key={i} className="skill-tag">{s}</span>
                )) : <span style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>No skills extracted</span>}
              </div>
            </div>
            <div className="card">
              <h3 style={{display:'flex',alignItems:'center',gap:8,fontSize:'1rem',fontWeight:600,marginBottom:16}}>
                <GraduationCap size={18} style={{color:'var(--green)'}}/> Education
              </h3>
              <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
                {(candidate.education||[]).length > 0 ? candidate.education.map((e,i) => (
                  <span key={i} className="badge badge-green" style={{textTransform:'capitalize'}}>{e}</span>
                )) : <span style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>No education info</span>}
              </div>
            </div>
            <div className="card">
              <h3 style={{display:'flex',alignItems:'center',gap:8,fontSize:'1rem',fontWeight:600,marginBottom:16}}>
                <Briefcase size={18} style={{color:'var(--yellow)'}}/> Experience
              </h3>
              {(candidate.experience||[]).length > 0 ? candidate.experience.map((e,i) => (
                <span key={i} className="badge badge-yellow">{e}</span>
              )) : <span style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>No experience info</span>}
            </div>
            <div className="card">
              <h3 style={{display:'flex',alignItems:'center',gap:8,fontSize:'1rem',fontWeight:600,marginBottom:16}}>
                <FileText size={18} style={{color:'var(--blue)'}}/> Resume File
              </h3>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{width:48,height:48,borderRadius:'var(--radius-sm)',background:'var(--blue-bg)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <FileText size={22} style={{color:'var(--blue)'}}/>
                </div>
                <div>
                  <div style={{fontWeight:600,fontSize:'0.9rem'}}>{candidate.resume_filename}</div>
                  <div style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>Uploaded {new Date(candidate.uploaded_at).toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>
          {candidate.resume_text && (
            <div className="card" style={{marginTop:24}}>
              <h3 style={{fontSize:'1rem',fontWeight:600,marginBottom:16}}>Extracted Text</h3>
              <pre style={{background:'var(--bg-input)',padding:16,borderRadius:'var(--radius-sm)',fontSize:'0.82rem',color:'var(--text-secondary)',whiteSpace:'pre-wrap',wordBreak:'break-word',maxHeight:500,overflow:'auto',lineHeight:1.6}}>
                {candidate.resume_text}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
