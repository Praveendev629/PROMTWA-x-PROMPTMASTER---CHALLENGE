import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ShieldCheck,
  Database,
  Lock,
  LogOut,
  KeyRound,
  Server,
} from 'lucide-react';
import { apiGet, clearToken } from '../services/api';
import type { HealthInfo, SettingsInfo } from '../types/api';
import { useAuth } from '../hooks/useAuth';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import { StatusBadge } from '../components/StatusBadge';

export default function Settings() {
  const navigate = useNavigate();
  const { user, refresh } = useAuth();
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [settings, setSettings] = useState<SettingsInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [h, s] = await Promise.all([
        apiGet<HealthInfo>('/api/health'),
        apiGet<{ settings: SettingsInfo }>('/api/settings'),
      ]);
      setHealth(h);
      setSettings(s.settings);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function logout() {
    clearToken();
    navigate('/login');
  }

  return (
    <div className="stack" style={{ maxWidth: 900 }}>
      <div>
        <h2 style={{ marginBottom: 4 }}>Settings</h2>
        <p className="muted small" style={{ margin: 0 }}>
          Service health, session and data-handling information.
        </p>
      </div>

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      {loading ? (
        <div className="loading-row">
          <Spinner label="Loading status…" />
        </div>
      ) : (
        <div className="grid-2">
          <div className="panel">
            <div className="section-title">
              <Activity size={16} aria-hidden="true" /> API health
            </div>
            {health ? (
              <table className="data" style={{ minWidth: 0 }}>
                <tbody>
                  <tr>
                    <th scope="row">Status</th>
                    <td>
                      <StatusBadge value={health.status === 'ok' ? 'completed' : health.status} />
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Mode</th>
                    <td>
                      <span className={health.mode === 'gemini' ? 'badge badge-green' : 'badge badge-amber'}>
                        {health.mode}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Version</th>
                    <td className="mono">{health.version}</td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <p className="muted small">Unavailable</p>
            )}
          </div>

          <div className="panel">
            <div className="section-title">
              <Server size={16} aria-hidden="true" /> Model configuration
            </div>
            <table className="data" style={{ minWidth: 0 }}>
              <tbody>
                <tr>
                  <th scope="row">Gemini configured</th>
                  <td>
                    {settings ? (
                      <span className={settings.gemini_configured ? 'badge badge-green' : 'badge badge-amber'}>
                        {settings.gemini_configured ? 'Yes' : 'No — offline mode'}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Active mode</th>
                  <td>{settings?.mode || '—'}</td>
                </tr>
                <tr>
                  <th scope="row">Data retention</th>
                  <td>{settings ? `${settings.data_retention_days} days` : '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="panel">
            <div className="section-title">
              <KeyRound size={16} aria-hidden="true" /> Session
            </div>
            <table className="data" style={{ minWidth: 0 }}>
              <tbody>
                <tr>
                  <th scope="row">Name</th>
                  <td>{user?.name || '—'}</td>
                </tr>
                <tr>
                  <th scope="row">Email</th>
                  <td>{user?.email || '—'}</td>
                </tr>
                <tr>
                  <th scope="row">Role</th>
                  <td>{user?.role || '—'}</td>
                </tr>
                <tr>
                  <th scope="row">Auth token</th>
                  <td className="mono small">
                    {localStorage.getItem('lexforge_token')
                      ? `${localStorage.getItem('lexforge_token')?.slice(0, 12)}…`
                      : 'none'}
                  </td>
                </tr>
              </tbody>
            </table>
            <button type="button" className="btn btn-danger" style={{ marginTop: 12 }} onClick={logout}>
              <LogOut size={15} aria-hidden="true" /> Log out
            </button>
          </div>

          <div className="panel">
            <div className="section-title">
              <Lock size={16} aria-hidden="true" /> Security notes
            </div>
            <ul className="list-plain">
              <li>Bearer token stored in localStorage under <span className="mono">lexforge_token</span>; never logged.</li>
              <li>All API traffic authenticated; 401 responses clear the session and redirect to sign-in.</li>
              <li>PDF uploads validated server-side (type and size limits enforced).</li>
              <li>Corpus and report sources link out to official publications with <span className="mono">rel="noopener noreferrer"</span>.</li>
              <li>Simulated amendments are clearly marked hypothetical and never mutate statutes.</li>
              <li>Analysis output is preliminary — professional legal review is required before implementation.</li>
            </ul>
          </div>

          <div className="panel">
            <div className="section-title">
              <Database size={16} aria-hidden="true" /> Data retention
            </div>
            <p className="muted small">
              Projects, documents, runs and simulated amendments are retained for{' '}
              <strong>{settings?.data_retention_days ?? '—'} days</strong> after creation, then
              purged. Session tokens are invalidated on logout. Contact your administrator to
              request early deletion of a workspace.
            </p>
          </div>

          <div className="panel">
            <div className="section-title">
              <ShieldCheck size={16} aria-hidden="true" /> Compliance posture
            </div>
            <p className="muted small">
              LexForge produces preliminary compliance-engineering drafts only. Outputs require
              qualified legal review before being relied upon for regulatory filings or product
              decisions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
