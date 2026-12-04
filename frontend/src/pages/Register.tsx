import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { apiPost, setToken } from '../services/api';
import type { AuthResult } from '../types/api';
import BrandLogo from '../components/BrandLogo';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function validate() {
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Name is required.';
    else if (name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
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
      const data = await apiPost<AuthResult>('/api/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      setToken(data.token);
      navigate('/dashboard');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Registration failed');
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
            <h1>Build compliance into your architecture.</h1>
            <p className="muted">
              Create a LexForge workspace to organize regulatory projects, upload statutory PDFs
              and run cross-jurisdictional conflict analysis.
            </p>
            <ul className="auth-aside-points">
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Pre-seeded India DPDP, EU GDPR and California CCPA corpus</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Side-by-side conflict resolution & control mapping</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Downloadable PDF and standalone HTML audit reports</span>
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
          <h2 style={{ fontSize: 20, marginBottom: 4 }}>Create your workspace account</h2>
          <p className="muted small" style={{ marginTop: 0, marginBottom: 18 }}>
            Get started in seconds with full access to the seeded corpus.
          </p>

          {formError ? <ErrorBanner message={formError} /> : null}

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                className="input"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'reg-name-error' : undefined}
                placeholder="Ada Lovelace"
              />
              {errors.name ? (
                <p className="field-error" id="reg-name-error">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
                className="input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'reg-email-error' : undefined}
                placeholder="you@company.com"
              />
              {errors.email ? (
                <p className="field-error" id="reg-email-error">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="reg-password">Password</label>
              <div className="input-wrap">
                <input
                  id="reg-password"
                  className="input"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'reg-password-error' : undefined}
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
                <p className="field-error" id="reg-password-error">
                  {errors.password}
                </p>
              ) : (
                <p className="hint">Use at least 8 characters.</p>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? <Spinner /> : <UserPlus size={16} aria-hidden="true" />}
              {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <div className="divider" style={{ margin: '18px 0 14px' }} />

          <p className="small muted" style={{ marginBottom: 6 }}>
            Already registered? <Link to="/login">Sign in</Link>
          </p>
          <p className="small faint" style={{ margin: 0 }}>
            <Link to="/">Back to home</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
