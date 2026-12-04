import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileCheck2,
  Bot,
  TableProperties,
  GitBranch,
  ArrowRight,
} from 'lucide-react';
import Disclaimer, { DISCLAIMER_TEXT } from '../components/Disclaimer';

const features = [
  {
    icon: FileCheck2,
    title: 'Evidence-verified citations',
    body: 'Every finding is anchored to exact statutory text with retrieval dates, document versions and source links.',
  },
  {
    icon: Bot,
    title: 'Multi-agent analysis',
    body: 'Specialised agents retrieve, reconcile, classify and review — with transparent progress summaries per run.',
  },
  {
    icon: TableProperties,
    title: 'Conflict matrix',
    body: 'Cross-jurisdictional obligations classified as direct, apparent, conditional or unresolved, with reasoning and exceptions.',
  },
  {
    icon: GitBranch,
    title: 'Amendment simulator',
    body: 'Model a hypothetical regulatory change and measure its blast radius across obligations, conflicts and controls.',
  },
];

export default function Landing() {
  return (
    <div>
      <nav className="landing-nav" aria-label="Main">
        <span className="row" style={{ fontWeight: 750, letterSpacing: '0.03em', gap: 9 }}>
          <ShieldCheck size={20} aria-hidden="true" />
          LEXFORGE
        </span>
        <span className="row" style={{ gap: 10 }}>
          <Link className="btn btn-sm" to="/login">
            Sign in
          </Link>
          <Link className="btn btn-primary btn-sm" to="/register">
            Create account
          </Link>
        </span>
      </nav>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="badge badge-purple" style={{ marginBottom: 16 }}>
              Cross-jurisdictional regulatory conflict resolver
            </span>
            <h1>Where Regulations Conflict, Intelligence Finds the Path.</h1>
            <p className="hero-sub">
              LexForge maps feature requirements against overlapping statutes in India, the EU and
              California — surfacing verifiable obligations, classified conflicts, a compliant
              architecture and a simulator for regulatory change.
            </p>
            <div className="row" style={{ gap: 12 }}>
              <Link className="btn btn-primary" to="/register">
                Start an analysis <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="btn" to="/login">
                Sign in
              </Link>
              <Link className="btn btn-ghost" to="/dashboard">
                Go to dashboard
              </Link>
            </div>
          </div>
          <aside className="hero-aside" aria-label="Jurisdictions covered">
            <span className="hero-aside-label">Jurisdictions mapped</span>
            <ul>
              <li>
                <span className="ja-name">India</span>
                <span className="ja-code">DPDP Act 2023</span>
              </li>
              <li>
                <span className="ja-name">European Union</span>
                <span className="ja-code">GDPR</span>
              </li>
              <li>
                <span className="ja-name">California</span>
                <span className="ja-code">CCPA / CPRA</span>
              </li>
            </ul>
          </aside>
        </div>
      </section>

      <section aria-label="Product features">
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, body }) => (
            <article className="feature-card card" key={title}>
              <div className="feature-icon" aria-hidden="true">
                <Icon size={18} />
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <div id="disclaimer" style={{ scrollMarginTop: 20 }}>
          <strong style={{ color: 'var(--text-dim)' }}>Legal disclaimer</strong>
          <p className="legal-note" style={{ marginTop: 8 }}>
            {DISCLAIMER_TEXT}
          </p>
        </div>
        <div className="divider" />
        <div className="row-between">
          <span>© {new Date().getFullYear()} LexForge</span>
          <span className="row" style={{ gap: 14 }}>
            <Link to="/login">Sign in</Link>
            <Link to="/corpus">Legal corpus</Link>
          </span>
        </div>
        <div style={{ marginTop: 14 }}>
          <Disclaimer compact />
        </div>
      </footer>
    </div>
  );
}
