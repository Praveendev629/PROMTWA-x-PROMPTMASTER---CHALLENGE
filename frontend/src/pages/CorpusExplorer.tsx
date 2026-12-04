import { useCallback, useEffect, useState } from 'react';
import { Scale, ExternalLink, Library } from 'lucide-react';
import { apiGet } from '../services/api';
import type { CorpusDocument, LegalSection } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import VerificationBadge from '../components/VerificationBadge';

export default function CorpusExplorer() {
  const [docs, setDocs] = useState<CorpusDocument[] | null>(null);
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

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ marginBottom: 4 }}>Legal corpus explorer</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Seeded statutes and regulations. Open a document to inspect indexed sections and
            their exact statutory text.
          </p>
        </div>
        <button type="button" className="btn" onClick={() => void load()}>
          <Library size={15} aria-hidden="true" /> Refresh
        </button>
      </div>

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
      ) : (
        <div className="grid-3">
          {docs.map((d) => (
            <article
              key={d.id}
              className="card clickable"
              onClick={() => void openDocument(d.id)}
            >
              <div className="row-between" style={{ marginBottom: 8 }}>
                <div className="feature-icon" aria-hidden="true">
                  <Scale size={17} />
                </div>
                <span className="badge badge-blue">{d.jurisdiction || '—'}</span>
              </div>
              <h3 style={{ fontSize: 15 }}>{d.title}</h3>
              <p className="muted small" style={{ marginBottom: 6 }}>
                {d.issuing_authority || 'Issuing authority not specified'}
              </p>
              <div className="row-between">
                <span className="faint small">
                  {d.section_count ?? d.sections?.length ?? 0} sections
                </span>
                {d.source_url ? (
                  <a
                    href={d.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="small row"
                    style={{ gap: 4 }}
                    onClick={(e) => e.stopPropagation()}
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
              {openDoc.jurisdiction ? <span className="badge badge-blue">{openDoc.jurisdiction}</span> : null}
              {openDoc.issuing_authority ? <span className="muted small">{openDoc.issuing_authority}</span> : null}
              {openDoc.source_url ? (
                <a href={openDoc.source_url} target="_blank" rel="noopener noreferrer">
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
              <span className="badge badge-blue">{section.jurisdiction}</span>
              <VerificationBadge value={section.verification_status} />
            </div>
            {section.heading ? <h3 style={{ fontSize: 15 }}>{section.heading}</h3> : null}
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
              <a href={section.source_url} target="_blank" rel="noopener noreferrer">
                Open official source
              </a>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
