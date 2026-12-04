import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { apiPost, setToken } from '../services/api';
import type { AuthResult } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-brand">
          <ShieldCheck size={20} aria-hidden="true" />
          LEXFORGE
        </div>
        <p className="muted small" style={{ marginTop: 0 }}>
          Create your workspace account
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
            <input
              id="reg-password"
              className="input"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'reg-password-error' : undefined}
              placeholder="Minimum 8 characters"
            />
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

        <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>
          Already registered? <Link to="/login">Sign in</Link>
        </p>
        <p className="small faint" style={{ marginTop: 8, marginBottom: 0 }}>
          <Link to="/">Back to home</Link>
        </p>
      </div>
    </div>
  );
}
