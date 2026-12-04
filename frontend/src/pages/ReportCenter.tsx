import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileBarChart, FileDown, FileCode2, RefreshCw } from 'lucide-react';
import { apiDownload, apiGet } from '../services/api';
import type { Report, RunSummary } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { sanitizeReportHtml } from '../utils/sanitizeHtml';

interface Props {
  runId: string;
  projectId?: string;
}

export default function ReportCenter({ runId, projectId }: Props) {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloads, setDownloads] = useState<string | null>(null);
  const [pastRuns, setPastRuns] = useState<RunSummary[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<{ report: Report }>(`/api/runs/${runId}/report`);
      setReport(data.report);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load report');
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [runId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!projectId) return;
    apiGet<{ runs: RunSummary[] }>(`/api/projects/${projectId}/runs`)
      .then((d) => setPastRuns(d.runs.filter((r) => r.status === 'completed')))
      .catch(() => setPastRuns([]));
  }, [projectId]);

  async function download(kind: 'pdf' | 'html') {
    setDownloads(kind);
    try {
      await apiDownload(
        `/api/runs/${runId}/report.${kind}`,
        `lexforge-report-${runId.slice(0, 8)}.${kind}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Download failed');
    } finally {
      setDownloads(null);
    }
  }

  return (
    <div className="stack">
      <div className="panel">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>
            <FileBarChart size={16} aria-hidden="true" /> Compliance report
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="btn btn-sm" onClick={() => void load()} disabled={loading}>
              <RefreshCw size={14} aria-hidden="true" /> Refresh
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => void download('pdf')}
              disabled={downloads !== null}
            >
              {downloads === 'pdf' ? <Spinner /> : <FileDown size={14} aria-hidden="true" />}
              Download PDF
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => void download('html')}
              disabled={downloads !== null}
            >
              {downloads === 'html' ? <Spinner /> : <FileCode2 size={14} aria-hidden="true" />}
              Download HTML
            </button>
          </div>
        </div>

        {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

        {loading ? (
          <div className="loading-row">
            <Spinner label="Generating report…" />
          </div>
        ) : report ? (
          <div>
            <div className="row-between" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>{report.title}</h3>
              <span className="muted small">
                {report.generated_at ? new Date(report.generated_at).toLocaleString() : ''}
              </span>
            </div>
            {report.sections && report.sections.length > 0 ? (
              report.sections.map((s, i) => (
                <section key={i} style={{ marginBottom: 20 }}>
                  <h2 style={{ fontSize: 18 }}>{s.heading}</h2>
                  <div
                    className="report-html"
                    dangerouslySetInnerHTML={{ __html: sanitizeReportHtml(s.html) }}
                  />
                </section>
              ))
            ) : (
              <EmptyState
                title="Report has no sections"
                message="The backend returned an empty report for this run."
              />
            )}
            {report.disclaimer ? (
              <p className="faint small" style={{ marginTop: 12 }}>
                {report.disclaimer}
              </p>
            ) : null}
          </div>
        ) : (
          <EmptyState
            title="Report unavailable"
            message="No report could be generated for this run yet."
          />
        )}
      </div>

      {pastRuns.length > 0 ? (
        <div className="panel">
          <div className="section-title">Past run reports</div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">Run</th>
                  <th scope="col">Feature</th>
                  <th scope="col">Status</th>
                  <th scope="col">Created</th>
                  <th scope="col"> </th>
                </tr>
              </thead>
              <tbody>
                {pastRuns.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">{r.id.slice(0, 8)}</td>
                    <td style={{ maxWidth: 300 }}>
                      {r.feature_description.length > 90
                        ? `${r.feature_description.slice(0, 90)}…`
                        : r.feature_description}
                    </td>
                    <td>
                      <StatusBadge value={r.status} />
                    </td>
                    <td>{new Date(r.created_at).toLocaleString()}</td>
                    <td>
                      <Link className="btn btn-sm" to={`/runs/${r.id}`}>
                        {r.id === runId ? 'Current' : 'Open report'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
