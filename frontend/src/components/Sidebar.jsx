import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  Brain, Shield, LogOut
} from 'lucide-react';
import { useAuth } from './AuthContext';

export default function Sidebar() {
  const navigate = useNavigate();
  const { logout, adminUser } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="topnav">
      <div className="topnav-left">
        <div className="topnav-brand" onClick={() => navigate('/dashboard/jobs')} style={{ cursor: 'pointer' }}>
          <div className="topnav-logo">
            <Brain size={20} />
          </div>
          <span className="topnav-title">ResumeAI</span>
        </div>
      </div>
      <div className="topnav-right">
        <div className="topnav-badge">
          <Shield size={14} />
          <span>Bias-Free Scoring</span>
        </div>
        {adminUser && (
          <div className="topnav-user">
            <div className="topnav-avatar">{adminUser[0]?.toUpperCase()}</div>
            <span>{adminUser}</span>
          </div>
        )}
        <button className="topnav-logout" onClick={handleLogout} id="logout-btn" title="Logout">
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
}
