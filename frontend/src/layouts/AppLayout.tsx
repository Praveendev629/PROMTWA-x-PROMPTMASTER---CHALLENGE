import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import { getToken } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function AppLayout({ title }: { title?: string }) {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const routeTitle = (() => {
    const p = location.pathname;
    if (p.startsWith('/dashboard')) return 'Dashboard';
    if (p.startsWith('/projects/')) return 'Project workspace';
    if (p.startsWith('/runs/')) return 'Analysis run';
    if (p.startsWith('/corpus')) return 'Legal corpus';
    if (p.startsWith('/reports')) return 'Report center';
    if (p.startsWith('/settings')) return 'Settings';
    return 'LexForge';
  })();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spinner large label="Loading session…" />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      {menuOpen ? <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} /> : null}
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} onLogout={logout} />
      <div className="app-main">
        <Topbar
          title={title || routeTitle}
          userEmail={user?.email}
          onHamburger={() => setMenuOpen(true)}
          onLogout={logout}
        />
        <main id="main-content" className="app-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
