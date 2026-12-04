import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileBarChart, FolderKanban, PlayCircle, ArrowRight } from 'lucide-react';
import { apiGet } from '../services/api';
import type { Project, RunSummary } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

interface ProjectRuns {
  project: Project;
  runs: RunSummary[];
}

export default function Reports() {
  const [items, setItems] = useState<ProjectRuns[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const p = await apiGet<{ projects: Project[] }>('/api/projects');
      const result: ProjectRuns[] = await Promise.all(
        p.projects.map(async (project) => {
          try {
            const r = await apiGet<{ runs: RunSummary[] }>(`/api/projects/${project.id}/runs`);
            return { project, runs: r.runs.filter((x) => x.status === 'completed') };
          } catch {
            return { project, runs: [] };
          }
        }),
      );
      setItems(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load reports');
      setItems([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const totalRuns = items?.reduce((n, i) => n + i.runs.length, 0) ?? 0;

  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 4 }}>
        <div>
          <h2>Report center</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Audit-ready PDF and HTML compliance reports generated for completed runs.
          </p>
        </div>
        <button type="button" className="btn" onClick={() => void load()}>
          <FileBarChart size={15} aria-hidden="true" /> Refresh
        </button>
      </div>

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      {items === null ? (
        <div className="loading-row">
          <Spinner label="Loading reports…" />
        </div>
      ) : totalRuns === 0 ? (
        <EmptyState
          title="No reports yet"
          message="Complete an analysis run — reports are generated automatically and can be downloaded as PDF or HTML."
          action={
            <Link className="btn btn-primary" to="/dashboard">
              Go to dashboard <ArrowRight size={16} aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <div className="stack">
          {items
            .filter((i) => i.runs.length > 0)
            .map(({ project, runs }) => (
              <div className="panel panel-accent" key={project.id}>
                <div className="row-between" style={{ marginBottom: 12 }}>
                  <div className="section-title" style={{ marginBottom: 0 }}>
                    <FolderKanban size={16} aria-hidden="true" />
                    <Link to={`/projects/${project.id}`}>{project.name}</Link>
                  </div>
                  <span className="badge badge-grey tabular">{runs.length} reports</span>
                </div>
                <div className="table-wrap">
                  <table className="data">
                    <thead>
                      <tr>
                        <th scope="col">Run</th>
                        <th scope="col">Feature</th>
                        <th scope="col">Jurisdictions</th>
                        <th scope="col">Conflicts</th>
                        <th scope="col">Created</th>
                        <th scope="col"> </th>
                      </tr>
                    </thead>
                    <tbody>
                      {runs.map((r) => (
                        <tr key={r.id}>
                          <td className="mono">{r.id.slice(0, 8)}</td>
                          <td style={{ maxWidth: 320 }}>
                            {r.feature_description.length > 110
                              ? `${r.feature_description.slice(0, 110)}…`
                              : r.feature_description}
                          </td>
                          <td>{r.jurisdictions.join(', ')}</td>
                          <td>
                            <span className="badge badge-grey tabular">{r.conflict_count}</span>
                          </td>
                          <td className="tabular">{new Date(r.created_at).toLocaleString()}</td>
                          <td>
                            <Link className="btn btn-sm btn-primary" to={`/runs/${r.id}?tab=report`}>
                              <PlayCircle size={14} aria-hidden="true" /> Open report
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
