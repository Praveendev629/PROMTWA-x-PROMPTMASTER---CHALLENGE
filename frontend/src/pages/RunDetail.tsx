import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  ClipboardList,
  LayoutGrid,
  GitBranch,
  FlaskConical,
  FileBarChart,
  ScrollText,
  Bot,
} from 'lucide-react';
import { apiGet } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import type { RunDetail as RunDetailType } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import { StatusBadge, VerificationBadge } from '../components/StatusBadge';
import Disclaimer from '../components/Disclaimer';
import ConflictMatrix from './ConflictMatrix';
import ArchitectureStudio from './ArchitectureStudio';
import AmendmentSimulator from './AmendmentSimulator';
import ReportCenter from './ReportCenter';

type Tab =
  | 'evidence'
  | 'obligations'
  | 'claims'
  | 'conflicts'
  | 'architecture'
  | 'amendments'
  | 'report';

const MAX_POLLS = 60;
const POLL_MS = 1500;

const VALID_TABS: Tab[] = [
  'evidence',
  'obligations',
  'claims',
  'conflicts',
  'architecture',
  'amendments',
  'report',
];

function initialTab(raw: string | null): Tab {
  return raw && (VALID_TABS as string[]).includes(raw) ? (raw as Tab) : 'evidence';
}

export default function RunDetail() {
  const { runId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [run, setRun] = useState<RunDetailType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>(() => initialTab(searchParams.get('tab')));
  const [polls, setPolls] = useState(0);
  const pollsRef = useRef(0);
  const [pollError, setPollError] = useState<string | null>(null);

  const selectTab = (next: Tab) => {
    setTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  const fetchRun = useCallback(async () => {
    try {
      const data = await apiGet<{ run: RunDetailType }>(`/api/runs/${runId}`);
      setRun(data.run);
      setError(null);
      return data.run;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load run');
      return null;
    }
  }, [runId]);

  useEffect(() => {
    setRun(null);
    setError(null);
    setPolls(0);
    pollsRef.current = 0;
    setPollError(null);
    void fetchRun();
  }, [fetchRun]);

  const status = run?.status;
  const active = !!run && status !== 'completed' && status !== 'failed' && !pollError;

  usePolling(async () => {
    pollsRef.current += 1;
    setPolls(pollsRef.current);
    if (pollsRef.current > MAX_POLLS) {
      setPollError(
        'Analysis timed out after 90 seconds. The run may still be processing — reload to check.',
      );
      return;
    }
    const next = await fetchRun();
    if (next && (next.status === 'completed' || next.status === 'failed')) {
      pollsRef.current = 0;
      setPolls(0);
    }
  }, POLL_MS, active);

  if (error && !run) {
    return (
      <div>
        <ErrorBanner message={error} onRetry={() => void fetchRun()} />
        <Link className="btn" to="/dashboard">
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </Link>
      </div>
    );
  }

  if (!run) {
    return (
      <div className="loading-row">
        <Spinner large label="Loading run…" />
      </div>
    );
  }

  const running = run.status !== 'completed' && run.status !== 'failed';

  const tabs: { key: Tab; label: string; icon: typeof Bot }[] = [
    { key: 'evidence', label: 'Evidence', icon: ScrollText },
    { key: 'obligations', label: 'Obligations', icon: ClipboardList },
    { key: 'claims', label: 'Claims', icon: BadgeCheck },
    { key: 'conflicts', label: 'Conflict Matrix', icon: LayoutGrid },
    { key: 'architecture', label: 'Architecture', icon: GitBranch },
    { key: 'amendments', label: 'Amendments', icon: FlaskConical },
    { key: 'report', label: 'Report', icon: FileBarChart },
  ];

  return (
    <div>
      <div className="row" style={{ marginBottom: 6 }}>
        <Link to={`/projects/${run.project_id}`} className="small row" style={{ gap: 5 }}>
          <ArrowLeft size={14} aria-hidden="true" /> Workspace
        </Link>
      </div>

      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <div className="row" style={{ gap: 10, marginBottom: 4 }}>
            <h2 style={{ margin: 0 }}>Analysis run</h2>
            <StatusBadge value={run.status} />
            <span className="badge badge-grey">{run.jurisdictions.join(', ')}</span>
          </div>
          <p className="muted small" style={{ margin: 0, maxWidth: 780 }}>
            {run.feature_description}
          </p>
        </div>
        <div className="row" style={{ gap: 10, fontSize: 12.5, color: 'var(--text-faint)' }}>
          <span>{run.conflict_count} conflicts</span>
          <span>{run.claim_count} claims</span>
          <span>{run.evidence?.length ?? 0} evidence</span>
          <span>{new Date(run.created_at).toLocaleString()}</span>
        </div>
      </div>

      {pollError ? <ErrorBanner message={pollError} onRetry={() => void fetchRun()} /> : null}

      {running ? (
        <div className="panel" style={{ marginBottom: 16 }} aria-live="polite">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>
              <Bot size={16} aria-hidden="true" /> Agents working…
            </div>
            <span className="muted small">Poll {Math.min(polls, MAX_POLLS)}/{MAX_POLLS}</span>
          </div>
          <div className="stack" style={{ gap: 8 }}>
            {(run.agent_logs || []).map((log, i) => (
              <div className="agent-row" key={`${log.agent}-${i}`}>
                <StatusBadge value={log.status} />
                <div>
                  <div className="agent-name">{log.agent}</div>
                  <div className="agent-summary">{log.summary}</div>
                </div>
              </div>
            ))}
            {(run.agent_logs || []).length === 0 ? (
              <div className="loading-row" style={{ padding: 6 }}>
                <Spinner label="Queued — waiting for the first agent to report…" />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {run.status === 'failed' ? (
        <ErrorBanner message="This run failed. Check agent logs below and retry the analysis." />
      ) : null}

      <div className="tabs" role="tablist" aria-label="Run result sections">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? 'tab active' : 'tab'}
            onClick={() => selectTab(key)}
            disabled={running && key !== 'evidence'}
          >
            <Icon size={15} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === 'evidence' ? <EvidenceTab run={run} /> : null}
        {tab === 'obligations' ? <ObligationsTab run={run} /> : null}
        {tab === 'claims' ? <ClaimsTab run={run} /> : null}
        {tab === 'conflicts' ? <ConflictMatrix conflicts={run.conflicts} /> : null}
        {tab === 'architecture' ? (
          <ArchitectureStudio
            spec={run.architecture}
            onShowEvidence={(sid) => {
              selectTab('evidence');
              window.setTimeout(() => {
                const el = document.getElementById(`section-${sid}`);
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el?.focus?.();
              }, 80);
            }}
          />
        ) : null}
        {tab === 'amendments' ? <AmendmentSimulator run={run} /> : null}
        {tab === 'report' ? <ReportCenter runId={run.id} projectId={run.project_id} /> : null}
      </div>

      <div style={{ marginTop: 28 }}>
        <Disclaimer compact />
      </div>
    </div>
  );
}

function EvidenceTab({ run }: { run: RunDetailType }) {
  const evidence = run.evidence || [];
  if (evidence.length === 0) {
    return (
      <div className="empty-state">
        <h3>No evidence retrieved</h3>
        <p>Agents did not return statutory sections for this run. Try a more specific feature description.</p>
      </div>
    );
  }
  return (
    <div className="stack">
      <p className="muted small" style={{ marginTop: 0 }}>
        {evidence.length} statutory sections retrieved and quoted verbatim. Click a section to
        copy its identifier for the amendment simulator.
      </p>
      {evidence.map((s) => (
        <article className="card" key={s.section_id} id={`section-${s.section_id}`} tabIndex={-1}>
          <div className="row-between">
            <h3 style={{ fontSize: 15, marginBottom: 4 }}>
              {s.instrument} · § {s.section_number}
            </h3>
            <div className="row" style={{ gap: 8 }}>
              <span className="badge badge-blue">{s.jurisdiction}</span>
              {s.verification_status ? <span className="badge badge-grey">{s.verification_status}</span> : null}
            </div>
          </div>
          {s.heading ? <p className="muted small" style={{ margin: '0 0 8px' }}>{s.heading}</p> : null}
          <blockquote className="quote-block">{s.exact_text}</blockquote>
          <div className="evidence-meta">
            {s.page_number ? <span className="badge badge-grey">Page {s.page_number}</span> : null}
            {s.document_version ? <span className="badge badge-grey">v{s.document_version}</span> : null}
            {s.retrieval_date ? (
              <span className="badge badge-grey">Retrieved {s.retrieval_date}</span>
            ) : null}
            <span className="badge badge-grey mono" style={{ maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {s.section_id}
            </span>
          </div>
          {s.source_url ? (
            <a href={s.source_url} target="_blank" rel="noopener noreferrer">
              Open official source
            </a>
          ) : null}
        </article>
      ))}
    </div>
  );
}

function ObligationsTab({ run }: { run: RunDetailType }) {
  const rows = run.obligations || [];
  if (rows.length === 0) {
    return (
      <div className="empty-state">
        <h3>No obligations extracted</h3>
        <p>Obligations appear once agents complete evidence extraction for this run.</p>
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            <th scope="col">Type</th>
            <th scope="col">Obligation</th>
            <th scope="col">Jurisdiction</th>
            <th scope="col">Instrument / Section</th>
            <th scope="col">Responsible party</th>
            <th scope="col">Deadline</th>
            <th scope="col">Scope</th>
            <th scope="col">Conditions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((o, i) => (
            <tr key={`${o.id}-${i}`}>
              <td>
                <span
                  className={`badge ${
                    o.obligation_type === 'restriction'
                      ? 'badge-red'
                      : o.obligation_type === 'right' || o.obligation_type === 'permission'
                        ? 'badge-green'
                        : o.obligation_type === 'exception'
                          ? 'badge-violet'
                          : 'badge-blue'
                  }`}
                >
                  {o.obligation_type}
                </span>
              </td>
              <td style={{ minWidth: 260 }}>{o.text}</td>
              <td>{o.jurisdiction}</td>
              <td>
                {o.instrument}
                <br />
                <span className="mono faint">§ {o.section_number}</span>
              </td>
              <td>{o.responsible_party || '—'}</td>
              <td>{o.deadline || '—'}</td>
              <td>{o.territorial_scope || '—'}</td>
              <td style={{ maxWidth: 220 }}>{o.conditions || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ClaimsTab({ run }: { run: RunDetailType }) {
  const claims = run.claims || [];
  if (claims.length === 0) {
    return (
      <div className="empty-state">
        <h3>No claims yet</h3>
        <p>Verified claims appear here with their exact statutory quote and verification detail.</p>
      </div>
    );
  }
  return (
    <div className="stack">
      {claims.map((c) => (
        <article className="card" key={c.claim_id}>
          <div className="row-between" style={{ marginBottom: 8 }}>
            <span className="badge badge-grey">{c.claim_type.replace(/_/g, ' ')}</span>
            <VerificationBadge value={c.verification_status} />
          </div>
          <p style={{ marginBottom: 8, fontWeight: 550 }}>{c.claim_text}</p>
          <div className="row" style={{ gap: 8, marginBottom: 8 }}>
            <span className="badge badge-blue">{c.jurisdiction}</span>
            <span className="muted small">
              {c.instrument} · § {c.section_number}
            </span>
          </div>
          <blockquote className="quote-block">{c.exact_quote}</blockquote>
          {c.verification_detail ? (
            <p className="muted small" style={{ marginTop: 8, marginBottom: 0 }}>
              {c.verification_detail}
            </p>
          ) : null}
          {c.source_url ? (
            <p style={{ marginTop: 8, marginBottom: 0 }}>
              <a href={c.source_url} target="_blank" rel="noopener noreferrer">
                Open official source
              </a>
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
