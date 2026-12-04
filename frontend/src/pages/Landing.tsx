import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Bot,
  TableProperties,
  GitBranch,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import Disclaimer, { DISCLAIMER_TEXT } from '../components/Disclaimer';

const features = [
  {
    icon: FileCheck2,
    title: 'Evidence-verified citations',
    body: 'Every finding is anchored to exact statutory text with retrieval dates, document versions and source links.',
    accent: 'purple',
  },
  {
    icon: Bot,
    title: 'Multi-agent analysis',
    body: 'Seven specialized agents retrieve, extract, reconcile, verify and architect — with transparent progress logs.',
    accent: 'red',
  },
  {
    icon: TableProperties,
    title: 'Conflict matrix',
    body: 'Cross-jurisdictional obligations classified as direct, apparent, conditional or unresolved, with reasoning and exceptions.',
    accent: 'purple',
  },
  {
    icon: GitBranch,
    title: 'Amendment simulator',
    body: 'Model a hypothetical regulatory change and measure its blast radius across obligations, conflicts and controls.',
    accent: 'red',
  },
];

const steps = [
  {
    num: '1',
    title: 'Ingest & retrieve statutory evidence',
    body: 'Select jurisdictions or upload PDF statutes. LexForge indexes sections with SHA checksums and verbatim quotes.',
  },
  {
    num: '2',
    title: 'Verify claims & classify conflicts',
    body: 'Deterministic citation checks validate every claim against official source text before surfacing conflicts.',
  },
  {
    num: '3',
    title: 'Generate architecture & export reports',
    body: 'Inspect an interactive compliance control topology, test regulatory amendments and export PDF or HTML reports.',
  },
];

export default function Landing() {
  return (
    <div className="landing-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <nav className="landing-nav" aria-label="Main">
        <Link to="/" aria-label="LexForge home">
          <BrandLogo variant="lockup" size="md" />
        </Link>
        <span className="landing-nav-actions">
          <Link className="btn btn-sm" to="/login">
            Sign in
          </Link>
          <Link className="btn btn-primary btn-sm" to="/register">
            Create account
          </Link>
        </span>
      </nav>

      <main id="main-content" tabIndex={-1}>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="badge badge-violet" style={{ marginBottom: 16 }}>
              <ShieldCheck size={13} aria-hidden="true" />
              Cross-jurisdictional regulatory conflict resolver
            </span>
            <h1>Where Regulations Conflict, Intelligence Finds the Path.</h1>
            <p className="hero-sub">
              LexForge maps product requirements against overlapping statutes in India, the
              European Union and California — surfacing verifiable obligations, classified
              conflicts, a compliant architecture and a simulator for regulatory change.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to="/register">
                Start an analysis <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="btn btn-lg" to="/login">
                Sign in
              </Link>
              <Link className="btn btn-lg" to="/dashboard">
                Dashboard
              </Link>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>7 Agents</strong>
                <span>Fixed, auditable pipeline</span>
              </div>
              <div className="hero-metric">
                <strong>3 Jurisdictions</strong>
                <span>India · EU · California</span>
              </div>
              <div className="hero-metric">
                <strong>100% Verbatim</strong>
                <span>Exact-quote citation checks</span>
              </div>
            </div>
          </div>

          <aside className="hero-console" aria-label="Jurisdictions covered">
            <div className="hero-console-head">
              <BrandLogo variant="mark" size="md" />
              <span className="badge badge-green">
                <CheckCircle2 size={12} aria-hidden="true" />
                Verified legal corpus
              </span>
            </div>

            <ul className="jurisdiction-list">
              <li className="jurisdiction-item">
                <div>
                  <span className="ja-name">India</span>
                  <span className="ja-sub">Digital Personal Data Protection Act, 2023</span>
                </div>
                <span className="badge badge-red">IN</span>
              </li>
              <li className="jurisdiction-item">
                <div>
                  <span className="ja-name">European Union</span>
                  <span className="ja-sub">General Data Protection Regulation</span>
                </div>
                <span className="badge badge-violet">EU</span>
              </li>
              <li className="jurisdiction-item">
                <div>
                  <span className="ja-name">California</span>
                  <span className="ja-sub">CCPA / California Privacy Rights Act</span>
                </div>
                <span className="badge badge-blue">US-CA</span>
              </li>
            </ul>

            <div className="info-banner" style={{ marginTop: 14 }}>
              <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span className="small">
                Upload custom PDF statutes per project or analyze immediately using the seeded corpus.
              </span>
            </div>
          </aside>
        </div>
      </section>

      <section className="landing-section" aria-label="Product features">
        <div className="section-head">
          <h2>Built for compliance engineering, not guesswork</h2>
          <p>
            Every obligation, conflict classification and architectural control traces back to
            verified statutory text.
          </p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, body, accent }) => (
            <article className="feature-card card" key={title}>
              <div
                className={accent === 'red' ? 'feature-icon feature-icon-red' : 'feature-icon'}
                aria-hidden="true"
              >
                <Icon size={18} />
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>

        <div className="pipeline-strip" style={{ marginTop: 28 }}>
          {steps.map((s) => (
            <div className="pipeline-step" key={s.num}>
              <span className="pipeline-step-num">{s.num}</span>
              <h3 style={{ fontSize: 15, marginBottom: 6 }}>{s.title}</h3>
              <p className="muted small" style={{ margin: 0 }}>
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="row-between" style={{ marginBottom: 18 }}>
            <BrandLogo variant="lockup" size="sm" />
            <span className="row" style={{ gap: 16 }}>
              <Link to="/login">Sign in</Link>
              <Link to="/register">Create account</Link>
              <Link to="/corpus">Legal corpus</Link>
            </span>
          </div>
          <div id="disclaimer" style={{ scrollMarginTop: 20 }}>
            <strong style={{ color: 'var(--text-dim)' }}>Legal disclaimer</strong>
            <p className="legal-note" style={{ marginTop: 8 }}>
              {DISCLAIMER_TEXT}
            </p>
          </div>
          <div className="divider" />
          <div className="row-between">
            <span>© {new Date().getFullYear()} LexForge · Evidence-verified compliance engineering</span>
            <Disclaimer compact />
          </div>
        </div>
      </footer>
    </div>
  );
}
