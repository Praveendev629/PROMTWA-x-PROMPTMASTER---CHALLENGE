import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Library,
  FileBarChart,
  Settings as SettingsIcon,
  LogOut,
  ShieldCheck,
  Scale,
} from 'lucide-react';
import { clearToken } from '../services/api';

const LAST_PROJECT_KEY = 'lexforge_last_project';

interface SidebarProps {
  open: boolean;
  onNavigate: () => void;
  onLogout: () => void;
}

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/corpus', label: 'Corpus', icon: Library },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar({ open, onNavigate, onLogout }: SidebarProps) {
  const navigate = useNavigate();
  const lastProject = localStorage.getItem(LAST_PROJECT_KEY);

  function goProject() {
    navigate(lastProject ? `/projects/${lastProject}` : '/dashboard');
    onNavigate();
  }

  function logout() {
    clearToken();
    onLogout();
    navigate('/login');
  }

  return (
    <aside className={open ? 'sidebar open' : 'sidebar'} aria-label="Primary">
      <NavLink to="/dashboard" className="sidebar-brand" onClick={onNavigate}>
        <ShieldCheck size={20} aria-hidden="true" />
        LEXFORGE
      </NavLink>

      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </NavLink>
        ))}

        <button
          type="button"
          className="nav-link"
          style={{ background: 'none', border: '1px solid transparent', width: '100%', textAlign: 'left', cursor: 'pointer' }}
          onClick={goProject}
        >
          <FolderKanban size={16} aria-hidden="true" />
          Project
        </button>
      </nav>

      <div className="sidebar-footer">
        <a href="/#disclaimer" onClick={onNavigate} className="row" style={{ color: 'var(--text-faint)', fontSize: 12 }}>
          <Scale size={13} aria-hidden="true" />
          Legal disclaimer
        </a>
        <button type="button" className="btn btn-ghost btn-sm" onClick={logout} style={{ justifyContent: 'flex-start' }}>
          <LogOut size={15} aria-hidden="true" />
          Log out
        </button>
        <span className="faint small">v1.0 · Preliminary drafts only</span>
      </div>
    </aside>
  );
}
