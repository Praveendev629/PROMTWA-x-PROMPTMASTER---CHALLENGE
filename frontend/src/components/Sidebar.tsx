import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Library,
  FileBarChart,
  Settings as SettingsIcon,
  LogOut,
  Scale,
  Download,
} from 'lucide-react';
import { clearToken } from '../services/api';
import { usePwaInstall } from '../hooks/usePwaInstall';
import BrandLogo from './BrandLogo';

const LAST_PROJECT_KEY = 'lexforge_last_project';

interface SidebarProps {
  open: boolean;
  onNavigate: () => void;
  onLogout: () => void;
}

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/corpus', label: 'Legal Corpus', icon: Library },
  { to: '/reports', label: 'Report Center', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar({ open, onNavigate, onLogout }: SidebarProps) {
  const navigate = useNavigate();
  const lastProject = localStorage.getItem(LAST_PROJECT_KEY);
  const { canInstall, install } = usePwaInstall();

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
      <NavLink to="/dashboard" className="sidebar-brand" onClick={onNavigate} aria-label="LexForge dashboard">
        <BrandLogo variant="lockup" size="sm" />
      </NavLink>

      <nav className="sidebar-nav">
        <span className="sidebar-section-label">Workspace</span>
        {links.slice(0, 1).map(({ to, label, icon: Icon }) => (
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
          Active Project
        </button>

        <span className="sidebar-section-label" style={{ marginTop: 10 }}>
          Intelligence
        </span>
        {links.slice(1).map(({ to, label, icon: Icon }) => (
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
      </nav>

      <div className="sidebar-footer">
        {canInstall ? (
          <button
            type="button"
            className="btn btn-violet btn-sm"
            onClick={() => void install()}
            style={{ justifyContent: 'flex-start' }}
          >
            <Download size={14} aria-hidden="true" />
            Install app
          </button>
        ) : null}
        <a
          href="/#disclaimer"
          onClick={onNavigate}
          className="row"
          style={{ color: 'var(--text-dim)', fontSize: 12, gap: 7 }}
        >
          <Scale size={13} aria-hidden="true" />
          Legal disclaimer
        </a>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={logout}
          style={{ justifyContent: 'flex-start', paddingLeft: 6 }}
        >
          <LogOut size={15} aria-hidden="true" />
          Log out
        </button>
        <span className="faint small">v1.0 · Preliminary drafts only</span>
      </div>
    </aside>
  );
}
