import { Menu, LogOut, UserRound } from 'lucide-react';

interface TopbarProps {
  title: string;
  userEmail?: string;
  onHamburger: () => void;
  onLogout: () => void;
}

export default function Topbar({ title, userEmail, onHamburger, onLogout }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="row" style={{ gap: 12 }}>
        <button type="button" className="hamburger" onClick={onHamburger} aria-label="Open navigation menu">
          <Menu size={18} />
        </button>
        <h1 style={{ fontSize: 16, margin: 0, fontWeight: 650 }}>{title}</h1>
      </div>
      <div className="topbar-user">
        <UserRound size={15} aria-hidden="true" />
        <span>{userEmail || 'Signed in'}</span>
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
