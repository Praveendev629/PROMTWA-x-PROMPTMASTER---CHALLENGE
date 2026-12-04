import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FileText,
  FlaskConical,
  History,
  Info,
  Play,
  ArrowLeft,
  Scale,
  Sparkles,
} from 'lucide-react';
import { apiGet, apiPost, apiUpload } from '../services/api';
import type { CorpusDocument, LegalSection, Project, RunSummary } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import FileUpload from '../components/FileUpload';
import Modal from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';

type Tab = 'overview' | 'documents' | 'analyze' | 'runs';

const JURISDICTIONS = [
  { code: 'IN', label: 'India (IN)' },
  { code: 'EU', label: 'European Union (EU)' },
  { code: 'US-CA', label: 'United States — California (US-CA)' },
];

const DEMO_FEATURE =
  'International banking platform storing customer KYC and transaction logs in a regional data center in India while overseas EU security auditors require remote real-time access and 24-month audit retention.';

export default function Workspace() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  const [project, setProject] = useState<Project | null>(null);
  const [documents, setDocuments] = useState<CorpusDocument[] | null>(null);
  const [runs, setRuns] = useState<RunSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sectionDoc, setSectionDoc] = useState<CorpusDocument | null>(null);

  const loadAll = useCallback(async () => {
    setError(null);
    try {
      const [p, d, r] = await Promise.all([
        apiGet<{ project: Project }>(`/api/projects/${id}`),
        apiGet<{ documents: CorpusDocument[] }>(`/api/projects/${id}/documents`),
        apiGet<{ runs: RunSummary[] }>(`/api/projects/${id}/runs`),
      ]);
      setProject(p.project);
      setDocuments(d.documents);
      setRuns(r.runs);
      localStorage.setItem('lexforge_last_project', id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load project');
    }
  }, [id]);

  useEffect(() => {
    if (id) void loadAll();
  }, [id, loadAll]);

  async function upload(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    await apiUpload<{ document: CorpusDocument }>(`/api/projects/${id}/documents`, fd);
    const d = await apiGet<{ documents: CorpusDocument[] }>(`/api/projects/${id}/documents`);
    setDocuments(d.documents);
    setProject((prev) => (prev ? { ...prev, document_count: d.documents.length } : prev));
  }

  async function openDoc(docId: string) {
    try {
      const data = await apiGet<{ document: CorpusDocument }>(`/api/documents/${docId}`);
      setSectionDoc(data.document);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load document');
    }
  }

  if (error && !project) {
    return (
      <div>
        <ErrorBanner message={error} onRetry={() => void loadAll()} />
        <Link to="/dashboard" className="btn">
          <ArrowLeft size={16} aria-hidden="true" /> Back to dashboard
        </Link>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="loading-row">
        <Spinner large label="Loading workspace…" />
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: typeof Info; count?: number }[] = [
    { key: 'overview', label: 'Overview', icon: Info },
    { key: 'documents', label: 'Documents', icon: FileText, count: documents?.length ?? project.document_count },
    { key: 'analyze', label: 'Analyze', icon: FlaskConical },
    { key: 'runs', label: 'Runs', icon: History, count: runs?.length ?? project.run_count },
  ];

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/dashboard" className="row" style={{ gap: 5 }}>
          <ArrowLeft size={13} aria-hidden="true" /> Projects
        </Link>
        <span>/</span>
        <span>{project.name}</span>
      </div>

      <div className="page-head">
        <div>
          <h2>{project.name}</h2>
          <p className="muted small" style={{ margin: 0, maxWidth: 720 }}>
            {project.description}
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span className="badge badge-grey tabular">{project.document_count} documents</span>
          <span className="badge badge-violet tabular">{project.run_count} runs</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('analyze')}>
            <FlaskConical size={14} aria-hidden="true" />
            New Analysis
          </button>
        </div>
      </div>

      {error ? <ErrorBanner message={error} onRetry={() => void loadAll()} /> : null}

      <div
        className="tabs"
        role="tablist"
        aria-label="Workspace sections"
        onKeyDown={(e) => {
          const idx = tabs.findIndex((t) => t.key === tab);
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setTab(tabs[(idx + 1) % tabs.length].key);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setTab(tabs[(idx - 1 + tabs.length) % tabs.length].key);
          } else if (e.key === 'Home') {
            e.preventDefault();
            setTab(tabs[0].key);
          } else if (e.key === 'End') {
            e.preventDefault();
            setTab(tabs[tabs.length - 1].key);
          }
        }}
      >
        {tabs.map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            id={`ws-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={tab === key}
            aria-controls={`ws-panel-${key}`}
            tabIndex={tab === key ? 0 : -1}
            className={tab === key ? 'tab active' : 'tab'}
            onClick={() => setTab(key)}
          >
            <Icon size={15} aria-hidden="true" />
            {label}
            {count !== undefined ? <span className="tab-count">{count}</span> : null}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`ws-panel-${tab}`} aria-labelledby={`ws-tab-${tab}`}>
        {tab === 'overview' ? <OverviewTab project={project} runs={runs} onStartAnalyze={() => setTab('analyze')} /> : null}
        {tab === 'documents' ? (
          <DocumentsTab
            documents={documents}
            onUpload={upload}
            onOpen={openDoc}
          />
        ) : null}
        {tab === 'analyze' ? (
          <AnalyzeTab
            projectId={id}
            documentCount={project.document_count}
            onRunStarted={(runId) => navigate(`/runs/${runId}`)}
          />
        ) : null}
        {tab === 'runs' ? <RunsTab runs={runs} /> : null}
      </div>

      <Modal
        open={!!sectionDoc}
        title={sectionDoc?.title || 'Document sections'}
        wide
        onClose={() => setSectionDoc(null)}
      >
        {sectionDoc ? (
          <div className="stack">
            <div className="row" style={{ gap: 8 }}>
              {sectionDoc.jurisdiction ? (
                <span className="badge badge-blue">{sectionDoc.jurisdiction}</span>
              ) : null}
              {sectionDoc.issuing_authority ? (
                <span className="muted small">{sectionDoc.issuing_authority}</span>
              ) : null}
              {sectionDoc.source_url ? (
                <a href={sectionDoc.source_url} target="_blank" rel="noopener noreferrer">
                  Open official source
                </a>
              ) : null}
            </div>
            {sectionDoc.sections && sectionDoc.sections.length > 0 ? (
              sectionDoc.sections.map((s) => (
                <SectionCard key={s.section_id} section={s} />
              ))
            ) : (
              <EmptyState
                title="No sections parsed"
                message="This document has no indexed sections yet."
              />
            )}
          </div>
        ) : (
          <Spinner label="Loading sections…" />
        )}
      </Modal>
    </div>
  );
}

function SectionCard({ section }: { section: LegalSection }) {
  return (
    <article className="card">
      <div className="row-between" style={{ marginBottom: 6 }}>
        <h4 style={{ margin: 0 }}>
          {section.instrument} · § {section.section_number}
        </h4>
        <span className="badge badge-grey">{section.jurisdiction}</span>
      </div>
      {section.heading ? <p className="muted small" style={{ margin: '0 0 8px' }}>{section.heading}</p> : null}
      <blockquote className="quote-block" style={{ margin: 0 }}>
        {section.exact_text}
      </blockquote>
      <div className="row" style={{ gap: 12, marginTop: 10, fontSize: 12, color: 'var(--text-faint)' }}>
        {section.page_number ? <span>Page {section.page_number}</span> : null}
        {section.document_version ? <span>v{section.document_version}</span> : null}
        {section.retrieval_date ? <span>Retrieved {section.retrieval_date}</span> : null}
        {section.verification_status ? <span>{section.verification_status}</span> : null}
        {section.source_url ? (
          <a href={section.source_url} target="_blank" rel="noopener noreferrer">
            Open official source
          </a>
        ) : null}
      </div>
    </article>
  );
}

function OverviewTab({
  project,
  runs,
  onStartAnalyze,
}: {
  project: Project;
  runs: RunSummary[] | null;
  onStartAnalyze: () => void;
}) {
  const completed = runs?.filter((r) => r.status === 'completed').length ?? 0;
  return (
    <div className="stack">
      <div className="stat-grid">
        <div className="stat">
          <div className="stat-value">{project.document_count}</div>
          <div className="stat-label">Documents</div>
        </div>
        <div className="stat">
          <div className="stat-value">{runs?.length ?? '—'}</div>
          <div className="stat-label">Total runs</div>
        </div>
        <div className="stat">
          <div className="stat-value">{completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat">
          <div className="stat-value" style={{ fontSize: 18 }}>
            {project.created_at ? new Date(project.created_at).toLocaleDateString() : '—'}
          </div>
          <div className="stat-label">Created</div>
        </div>
      </div>

      <div className="panel">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>
            <Info size={16} aria-hidden="true" /> Project details
          </div>
          <button type="button" className="btn btn-sm btn-primary" onClick={onStartAnalyze}>
            <Play size={13} aria-hidden="true" /> Run analysis
          </button>
        </div>
        <div className="kv-list">
          <div className="kv-row">
            <span className="kv-key">Name</span>
            <span className="kv-val">{project.name}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Description</span>
            <span className="kv-val">{project.description}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Project ID</span>
            <span className="kv-val mono">{project.id}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">Created</span>
            <span className="kv-val tabular">{project.created_at ? new Date(project.created_at).toLocaleString() : '—'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocumentsTab({
  documents,
  onUpload,
  onOpen,
}: {
  documents: CorpusDocument[] | null;
  onUpload: (f: File) => Promise<void>;
  onOpen: (id: string) => Promise<void>;
}) {
  const [opening, setOpening] = useState<string | null>(null);

  return (
    <div className="stack">
      <div className="panel">
        <div className="section-title">
          <FileText size={16} aria-hidden="true" /> Upload document
        </div>
        <FileUpload onUpload={onUpload} label="Add a PDF statute or regulation" />
      </div>

      {documents === null ? (
        <div className="loading-row">
          <Spinner label="Loading documents…" />
        </div>
      ) : documents.length === 0 ? (
        <EmptyState
          title="No documents yet"
          message="Upload a PDF statute to index its sections for evidence retrieval, or rely on the seeded public corpus."
        />
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Jurisdiction</th>
                <th scope="col">Authority</th>
                <th scope="col">Sections</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.id}>
                  <td>{d.title}</td>
                  <td>{d.jurisdiction || '—'}</td>
                  <td>{d.issuing_authority || '—'}</td>
                  <td className="tabular">{d.section_count ?? d.sections?.length ?? '—'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={opening === d.id}
                      onClick={() => {
                        setOpening(d.id);
                        void onOpen(d.id).finally(() => setOpening(null));
                      }}
                    >
                      {opening === d.id ? <Spinner /> : <FileText size={14} aria-hidden="true" />}
                      View sections
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AnalyzeTab({
  projectId,
  documentCount,
  onRunStarted,
}: {
  projectId: string;
  documentCount: number;
  onRunStarted: (runId: string) => void;
}) {
  const [description, setDescription] = useState('');
  const [jurisdictions, setJurisdictions] = useState<string[]>(['IN', 'EU']);
  const [errors, setErrors] = useState<{ description?: string; jurisdictions?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  function toggle(j: string) {
    setJurisdictions((prev) => (prev.includes(j) ? prev.filter((x) => x !== j) : [...prev, j]));
  }

  function loadDemo() {
    setDescription(DEMO_FEATURE);
    setJurisdictions(['IN', 'EU']);
    setErrors({});
  }

  function validate() {
    const next: typeof errors = {};
    if (!description.trim()) next.description = 'Describe the feature you want analysed.';
    else if (description.trim().length < 30)
      next.description = 'Provide at least 30 characters of detail so agents can reason precisely.';
    if (jurisdictions.length === 0) next.jurisdictions = 'Select at least one jurisdiction.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const data = await apiPost<{ run: { id: string } }>(`/api/projects/${projectId}/analyze`, {
        feature_description: description.trim(),
        jurisdictions,
      });
      onRunStarted(data.run.id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Analysis failed to start');
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ maxWidth: 800 }}>
      <div className="panel panel-accent">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>
            <FlaskConical size={16} aria-hidden="true" /> Feature Analyzer
          </div>
          <button type="button" className="btn btn-violet btn-sm" onClick={loadDemo} disabled={busy}>
            <Sparkles size={13} aria-hidden="true" />
            Load India + EU Demo
          </button>
        </div>
        <p className="muted small" style={{ marginBottom: 16 }}>
          Describe the product feature under review. Seven agents will retrieve statutory evidence,
          verify claims, classify conflicts and propose a control architecture across the selected
          jurisdictions.
        </p>

        {formError ? <ErrorBanner message={formError} /> : null}

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="feature-desc">Feature description</label>
            <textarea
              id="feature-desc"
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={!!errors.description}
              placeholder="e.g. A cross-border instant payments feature that stores cardholder data in the EU and routes authorisation through US infrastructure, with retention for 24 months…"
              style={{ minHeight: 140 }}
            />
            {errors.description ? (
              <p className="field-error">{errors.description}</p>
            ) : (
              <p className="hint tabular">
                Minimum 30 characters ({description.trim().length}/30).
              </p>
            )}
          </div>

          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 18px' }}>
            <legend className="field" style={{ padding: 0, fontWeight: 600, color: 'var(--text-dim)', fontSize: 13 }}>
              Target jurisdictions
            </legend>
            <div className="check-row">
              {JURISDICTIONS.map((j) => (
                <label
                  key={j.code}
                  className={jurisdictions.includes(j.code) ? 'check-chip on' : 'check-chip'}
                >
                  <input
                    type="checkbox"
                    checked={jurisdictions.includes(j.code)}
                    onChange={() => toggle(j.code)}
                  />
                  {j.label}
                </label>
              ))}
            </div>
            {errors.jurisdictions ? <p className="field-error">{errors.jurisdictions}</p> : null}
          </fieldset>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? <Spinner /> : <Play size={16} aria-hidden="true" />}
            {busy ? 'Running 7-agent pipeline…' : 'Run analysis'}
          </button>
        </form>
      </div>

      {documentCount === 0 ? (
        <div className="info-banner" role="status">
          <Scale size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>
            This project has no uploaded documents. Analysis will automatically run against the
            seeded statutory corpus (DPDP Act 2023, GDPR, CCPA/CPRA).
          </span>
        </div>
      ) : null}
    </div>
  );
}

function RunsTab({ runs }: { runs: RunSummary[] | null }) {
  if (runs === null) {
    return (
      <div className="loading-row">
        <Spinner label="Loading runs…" />
      </div>
    );
  }
  if (runs.length === 0) {
    return (
      <EmptyState
        title="No runs yet"
        message="Submit a feature description in the Analyze tab to start your first cross-jurisdictional analysis."
      />
    );
  }
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            <th scope="col">Run</th>
            <th scope="col">Feature</th>
            <th scope="col">Jurisdictions</th>
            <th scope="col">Status</th>
            <th scope="col">Conflicts</th>
            <th scope="col">Claims</th>
            <th scope="col">Created</th>
            <th scope="col"> </th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r) => (
            <tr key={r.id}>
              <td className="mono">{r.id.slice(0, 8)}</td>
              <td style={{ maxWidth: 320 }}>
                {r.feature_description.length > 120
                  ? `${r.feature_description.slice(0, 120)}…`
                  : r.feature_description}
              </td>
              <td>{r.jurisdictions.join(', ')}</td>
              <td>
                <StatusBadge value={r.status} />
              </td>
              <td className="tabular">{r.conflict_count}</td>
              <td className="tabular">{r.claim_count}</td>
              <td className="tabular">{new Date(r.created_at).toLocaleString()}</td>
              <td>
                <Link className="btn btn-sm" to={`/runs/${r.id}`}>
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
