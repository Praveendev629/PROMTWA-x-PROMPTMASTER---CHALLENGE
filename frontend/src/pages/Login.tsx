import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { apiPost, setToken } from '../services/api';
import type { AuthResult } from '../types/api';
import BrandLogo from '../components/BrandLogo';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function validate() {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const data = await apiPost<AuthResult>('/api/auth/login', {
        email: email.trim(),
        password,
      });
      setToken(data.token);
      navigate('/dashboard');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <aside className="auth-aside" aria-label="LexForge overview">
        <div>
          <Link to="/" aria-label="Back to LexForge home">
            <BrandLogo variant="lockup" size="lg" />
          </Link>
          <div className="auth-aside-copy">
            <h1>Evidence-verified compliance engineering.</h1>
            <p className="muted">
              Analyze feature specifications across India DPDP Act 2023, EU GDPR and California
              CCPA/CPRA with verbatim statutory citations.
            </p>
            <ul className="auth-aside-points">
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>7-agent deterministic pipeline with per-step audit traces</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Interactive control architecture studio and PDF/HTML reports</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Hypothetical regulatory amendment simulator</span>
              </li>
            </ul>
          </div>
        </div>
        <p className="faint small" style={{ margin: 0 }}>
          Preliminary compliance-engineering drafts only · Not formal legal advice.
        </p>
      </aside>

      <main id="main-content" className="auth-wrap" tabIndex={-1}>
        <div className="auth-card">
          <div className="auth-brand">
            <BrandLogo variant="lockup" size="md" />
          </div>
          <h2 style={{ fontSize: 20, marginBottom: 4 }}>Sign in to your workspace</h2>
          <p className="muted small" style={{ marginTop: 0, marginBottom: 18 }}>
            Enter your account credentials to continue.
          </p>

          {formError ? <ErrorBanner message={formError} /> : null}

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                className="input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                placeholder="you@company.com"
              />
              {errors.email ? (
                <p className="field-error" id="login-email-error">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="input-wrap">
                <input
                  id="login-password"
                  className="input"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  className="input-addon"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password ? (
                <p className="field-error" id="login-password-error">
                  {errors.password}
                </p>
              ) : null}
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? <Spinner /> : <KeyRound size={16} aria-hidden="true" />}
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="divider" style={{ margin: '18px 0 14px' }} />

          <p className="small muted" style={{ marginBottom: 6 }}>
            No account? <Link to="/register">Create one</Link>
          </p>
          <p className="small faint" style={{ margin: 0 }}>
            <Link to="/">Back to home</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
