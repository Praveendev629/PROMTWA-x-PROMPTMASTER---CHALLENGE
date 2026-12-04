import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  ArrowRight,
  CalendarDays,
  Files,
  PlayCircle,
  Search,
} from 'lucide-react';
import { apiGet, apiPost } from '../services/api';
import type { Project } from '../types/api';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import Disclaimer from '../components/Disclaimer';

const LAST_PROJECT_KEY = 'lexforge_last_project';

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; description?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await apiGet<{ projects: Project[] }>('/api/projects');
      setProjects(data.projects);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load projects');
      setProjects([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function validate() {
    const next: typeof fieldErrors = {};
    if (!name.trim()) next.name = 'Project name is required.';
    else if (name.trim().length < 3) next.name = 'Name must be at least 3 characters.';
    if (!description.trim()) next.description = 'Description is required.';
    else if (description.trim().length < 10)
      next.description = 'Describe the feature in at least 10 characters.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const data = await apiPost<{ project: Project }>('/api/projects', {
        name: name.trim(),
        description: description.trim(),
      });
      localStorage.setItem(LAST_PROJECT_KEY, data.project.id);
      setModalOpen(false);
      setName('');
      setDescription('');
      navigate(`/projects/${data.project.id}`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not create project');
    } finally {
      setBusy(false);
    }
  }

  const totalDocs = projects?.reduce((n, p) => n + p.document_count, 0) ?? 0;
  const totalRuns = projects?.reduce((n, p) => n + p.run_count, 0) ?? 0;
  const q = query.trim().toLowerCase();
  const filtered = projects
    ? projects.filter(
        (p) => !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
      )
    : null;

  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 4 }}>
        <div>
          <h2>Projects</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Organize statutory documents, multi-agent analysis runs and regulatory simulations.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} aria-hidden="true" />
          New Project
        </button>
      </div>

      {projects && projects.length > 0 ? (
        <div className="stat-grid">
          <div className="stat">
            <div className="stat-value">{projects.length}</div>
            <div className="stat-label">Active projects</div>
          </div>
          <div className="stat">
            <div className="stat-value">{totalDocs}</div>
            <div className="stat-label">Uploaded statutes</div>
          </div>
          <div className="stat">
            <div className="stat-value">{totalRuns}</div>
            <div className="stat-label">Analysis runs</div>
          </div>
          <div className="stat">
            <div className="stat-value" style={{ fontSize: 16, paddingTop: 4 }}>
              IN · EU · US-CA
            </div>
            <div className="stat-label">Seeded corpus</div>
          </div>
        </div>
      ) : null}

      {projects && projects.length > 2 ? (
        <div className="filter-bar">
          <div className="input-wrap" style={{ flex: 1, maxWidth: 360 }}>
            <input
              type="search"
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter projects by name or description…"
              aria-label="Filter projects"
              style={{ paddingLeft: 34 }}
            />
            <Search
              size={15}
              aria-hidden="true"
              style={{ position: 'absolute', left: 11, color: 'var(--text-faint)', pointerEvents: 'none' }}
            />
          </div>
          <span className="faint small tabular">
            Showing {filtered?.length ?? 0} of {projects.length}
          </span>
        </div>
      ) : null}

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      {projects === null ? (
        <div className="loading-row">
          <Spinner label="Loading projects…" />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          message="Create your first project to upload statutory documents and run a cross-jurisdictional conflict analysis."
          action={
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={16} aria-hidden="true" />
              New Project
            </button>
          }
        />
      ) : filtered && filtered.length === 0 ? (
        <EmptyState
          title="No matching projects"
          message="Try clearing your search filter or create a new project."
          action={
            <button type="button" className="btn" onClick={() => setQuery('')}>
              Clear filter
            </button>
          }
        />
      ) : (
        <div className="grid-3">
          {(filtered || []).map((p) => (
            <article
              key={p.id}
              className="card clickable"
              style={{ display: 'flex', flexDirection: 'column' }}
            >
              <div className="row-between" style={{ marginBottom: 10 }}>
                <div className="feature-icon" aria-hidden="true">
                  <FolderKanban size={17} />
                </div>
                <ArrowRight size={16} aria-hidden="true" className="faint" />
              </div>
              <h3 style={{ fontSize: 16, marginBottom: 6 }}>
                <Link
                  to={`/projects/${p.id}`}
                  className="card-stretched-link"
                  style={{ color: 'inherit' }}
                  onClick={() => localStorage.setItem(LAST_PROJECT_KEY, p.id)}
                >
                  {p.name}
                </Link>
              </h3>
              <p className="muted small" style={{ flex: 1, marginBottom: 14 }}>
                {p.description}
              </p>
              <div
                className="row"
                style={{
                  gap: 14,
                  color: 'var(--text-faint)',
                  fontSize: 12,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border)',
                }}
              >
                <span className="row tabular" style={{ gap: 5 }}>
                  <Files size={13} aria-hidden="true" /> {p.document_count} docs
                </span>
                <span className="row tabular" style={{ gap: 5 }}>
                  <PlayCircle size={13} aria-hidden="true" /> {p.run_count} runs
                </span>
                <span className="row tabular" style={{ gap: 5 }}>
                  <CalendarDays size={13} aria-hidden="true" />
                  {p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}
                </span>
              </div>
              <span className="btn btn-sm" style={{ marginTop: 12, alignSelf: 'flex-start' }} aria-hidden="true">
                Open workspace
              </span>
            </article>
          ))}
        </div>
      )}

      <div style={{ marginTop: 12 }}>
        <Disclaimer compact />
      </div>

      <Modal open={modalOpen} title="New project" onClose={() => setModalOpen(false)}>
        {formError ? <ErrorBanner message={formError} /> : null}
        <form onSubmit={createProject} noValidate>
          <div className="field">
            <label htmlFor="proj-name">Project name</label>
            <input
              id="proj-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!fieldErrors.name}
              placeholder="Payments feature — IN/EU/US-CA"
            />
            {fieldErrors.name ? <p className="field-error">{fieldErrors.name}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="proj-desc">Description</label>
            <textarea
              id="proj-desc"
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={!!fieldErrors.description}
              placeholder="What feature or product are you evaluating for regulatory conflicts?"
            />
            {fieldErrors.description ? (
              <p className="field-error">{fieldErrors.description}</p>
            ) : null}
          </div>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? <Spinner /> : <Plus size={16} aria-hidden="true" />}
              {busy ? 'Creating…' : 'Create project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
