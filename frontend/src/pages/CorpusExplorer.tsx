import { useCallback, useEffect, useState } from 'react';
import { Scale, ExternalLink, Library, Search } from 'lucide-react';
import { apiGet } from '../services/api';
import type { CorpusDocument, LegalSection } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import VerificationBadge from '../components/VerificationBadge';

export default function CorpusExplorer() {
  const [docs, setDocs] = useState<CorpusDocument[] | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [openDoc, setOpenDoc] = useState<CorpusDocument | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [section, setSection] = useState<LegalSection | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await apiGet<{ documents: CorpusDocument[] }>('/api/corpus');
      setDocs(data.documents);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load corpus');
      setDocs([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function openDocument(docId: string) {
    setLoadingDoc(true);
    setError(null);
    try {
      const data = await apiGet<{ document: CorpusDocument }>(`/api/corpus/${docId}`);
      setOpenDoc(data.document);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load document');
    } finally {
      setLoadingDoc(false);
    }
  }

  const q = query.trim().toLowerCase();
  const visible = docs
    ? docs.filter(
        (d) =>
          !q ||
          d.title.toLowerCase().includes(q) ||
          (d.jurisdiction || '').toLowerCase().includes(q) ||
          (d.issuing_authority || '').toLowerCase().includes(q),
      )
    : null;

  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 4 }}>
        <div>
          <h2>Legal corpus explorer</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Verified public statutes seeded into LexForge. Open a document to inspect indexed
            sections and verbatim text.
          </p>
        </div>
        <button type="button" className="btn" onClick={() => void load()}>
          <Library size={15} aria-hidden="true" /> Refresh
        </button>
      </div>

      {docs && docs.length > 0 ? (
        <div className="filter-bar">
          <div className="input-wrap" style={{ flex: 1, maxWidth: 380 }}>
            <input
              type="search"
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search statutes by title, jurisdiction or authority…"
              aria-label="Search legal corpus"
              style={{ paddingLeft: 34 }}
            />
            <Search
              size={15}
              aria-hidden="true"
              style={{ position: 'absolute', left: 11, color: 'var(--text-faint)', pointerEvents: 'none' }}
            />
          </div>
          <span className="faint small tabular">
            {visible?.length ?? 0} of {docs.length} instruments
          </span>
        </div>
      ) : null}

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      {docs === null ? (
        <div className="loading-row">
          <Spinner label="Loading corpus…" />
        </div>
      ) : docs.length === 0 ? (
        <EmptyState
          title="Corpus is empty"
          message="The backend has not seeded any public statutes. Upload documents inside a project to create your own evidence base."
        />
      ) : visible && visible.length === 0 ? (
        <EmptyState
          title="No matching statutes"
          message="Try clearing your search filter."
          action={
            <button type="button" className="btn" onClick={() => setQuery('')}>
              Clear search
            </button>
          }
        />
      ) : (
        <div className="grid-3">
          {(visible || []).map((d) => (
            <article
              key={d.id}
              className="card clickable"
              style={{ display: 'flex', flexDirection: 'column' }}
            >
              <div className="row-between" style={{ marginBottom: 10 }}>
                <div className="feature-icon" aria-hidden="true">
                  <Scale size={17} />
                </div>
                <span className="badge badge-violet">{d.jurisdiction || '—'}</span>
              </div>
              <h3 style={{ fontSize: 15.5, marginBottom: 6 }}>
                <button
                  type="button"
                  className="card-stretched-link"
                  onClick={() => void openDocument(d.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'inherit',
                    font: 'inherit',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {d.title}
                </button>
              </h3>
              <p className="muted small" style={{ flex: 1, marginBottom: 14 }}>
                {d.issuing_authority || 'Issuing authority not specified'}
              </p>
              <div
                className="row-between"
                style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}
              >
                <span className="faint small tabular">
                  {d.section_count ?? d.sections?.length ?? 0} indexed sections
                </span>
                {d.source_url ? (
                  <a
                    href={d.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="small row card-secondary-action"
                    style={{ gap: 4 }}
                  >
                    Source <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={!!openDoc || loadingDoc}
        title={openDoc?.title || 'Loading document…'}
        wide
        onClose={() => {
          setOpenDoc(null);
          setSection(null);
        }}
      >
        {loadingDoc || !openDoc ? (
          <div className="loading-row">
            <Spinner label="Loading sections…" />
          </div>
        ) : (
          <div className="stack">
            <div className="row" style={{ gap: 8 }}>
              {openDoc.jurisdiction ? <span className="badge badge-violet">{openDoc.jurisdiction}</span> : null}
              {openDoc.issuing_authority ? <span className="muted small">{openDoc.issuing_authority}</span> : null}
              {openDoc.source_url ? (
                <a href={openDoc.source_url} target="_blank" rel="noopener noreferrer" className="small">
                  Open official source
                </a>
              ) : null}
            </div>

            {openDoc.sections && openDoc.sections.length > 0 ? (
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th scope="col">Section</th>
                      <th scope="col">Heading</th>
                      <th scope="col">Version</th>
                      <th scope="col"> </th>
                    </tr>
                  </thead>
                  <tbody>
                    {openDoc.sections.map((s) => (
                      <tr key={s.section_id}>
                        <td className="mono">§ {s.section_number}</td>
                        <td>{s.heading || '—'}</td>
                        <td>{s.document_version || '—'}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => setSection(s)}
                          >
                            View text
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No sections indexed"
                message="This document has no parsed sections yet."
              />
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={!!section}
        title={section ? `${section.instrument} · § ${section.section_number}` : 'Section'}
        wide
        onClose={() => setSection(null)}
      >
        {section ? (
          <div>
            <div className="row-between" style={{ marginBottom: 8 }}>
              <span className="badge badge-violet">{section.jurisdiction}</span>
              <VerificationBadge value={section.verification_status} />
            </div>
            {section.heading ? <h3 style={{ fontSize: 15.5 }}>{section.heading}</h3> : null}
            <div className="modal-quote">
              <blockquote className="quote-block">{section.exact_text}</blockquote>
            </div>
            <div className="evidence-meta">
              {section.retrieval_date ? (
                <span className="badge badge-grey">Retrieved {section.retrieval_date}</span>
              ) : null}
              {section.document_version ? (
                <span className="badge badge-grey">v{section.document_version}</span>
              ) : null}
              {section.page_number ? (
                <span className="badge badge-grey">Page {section.page_number}</span>
              ) : null}
              <span className="badge badge-grey mono">{section.section_id}</span>
            </div>
            {section.source_url ? (
              <a href={section.source_url} target="_blank" rel="noopener noreferrer" className="small">
                Open official source
              </a>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
