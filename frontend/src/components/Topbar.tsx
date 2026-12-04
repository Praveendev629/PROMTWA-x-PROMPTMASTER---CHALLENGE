import { Menu, LogOut } from 'lucide-react';

interface TopbarProps {
  title: string;
  userEmail?: string;
  onHamburger: () => void;
  onLogout: () => void;
}

function initialsFor(email?: string): string {
  if (!email) return 'LF';
  const local = email.split('@')[0] || 'LF';
  const parts = local.split(/[._-]/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return local.slice(0, 2).toUpperCase();
}

export default function Topbar({ title, userEmail, onHamburger, onLogout }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="row" style={{ gap: 12 }}>
        <button type="button" className="hamburger" onClick={onHamburger} aria-label="Open navigation menu">
          <Menu size={18} />
        </button>
        <h1 style={{ fontSize: 16, margin: 0, fontWeight: 700 }}>{title}</h1>
      </div>
      <div className="topbar-user">
        <span className="user-pill" title={userEmail || 'Signed in'}>
          <span className="user-avatar" aria-hidden="true">
            {initialsFor(userEmail)}
          </span>
          <span className="user-email">{userEmail || 'Signed in'}</span>
        </span>
        <button
          type="button"
          className="btn btn-sm"
          onClick={onLogout}
          aria-label="Log out"
        >
          <LogOut size={14} aria-hidden="true" />
          Logout
        </button>
      </div>
    </header>
  );
}
