import { useState } from 'react';
import { ChevronDown, ChevronUp, Scale } from 'lucide-react';
import type { Conflict } from '../types/api';
import { ClassificationBadge } from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

function DetailItem({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="detail-item">
      <h4>{label}</h4>
      <p>{value}</p>
    </div>
  );
}

function ConflictCard({ conflict }: { conflict: Conflict }) {
  const [open, setOpen] = useState(false);

  return (
    <article className="card">
      <div className="conflict-head">
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 6 }}>
            <span className="mono faint">{conflict.conflict_id}</span>
            <span className="badge badge-grey">{conflict.evidence_verification_status}</span>
          </div>
          <h3 style={{ fontSize: 16, marginBottom: 0 }}>
            {conflict.regulation_a} vs {conflict.regulation_b}
          </h3>
        </div>
        <ClassificationBadge value={conflict.classification} />
      </div>

      <div className="conflict-parts">
        <div className="conflict-part">
          <h4>Regulation A · {conflict.jurisdiction_a}</h4>
          <p style={{ fontWeight: 650, marginBottom: 4 }}>
            {conflict.regulation_a} — § {conflict.section_a}
          </p>
          <p className="muted small" style={{ marginBottom: 8 }}>
            {conflict.obligation_a}
          </p>
          <blockquote className="quote-block" style={{ fontSize: 12.5 }}>
            {conflict.quote_a}
          </blockquote>
        </div>
        <div className="conflict-part">
          <h4>Regulation B · {conflict.jurisdiction_b}</h4>
          <p style={{ fontWeight: 650, marginBottom: 4 }}>
            {conflict.regulation_b} — § {conflict.section_b}
          </p>
          <p className="muted small" style={{ marginBottom: 8 }}>
            {conflict.obligation_b}
          </p>
          <blockquote className="quote-block" style={{ fontSize: 12.5 }}>
            {conflict.quote_b}
          </blockquote>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <h4 style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-faint)' }}>
          Reasoning
        </h4>
        <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
          {conflict.reasoning}
        </p>
      </div>

      <div style={{ marginTop: 10 }}>
        <h4 style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-faint)' }}>
          Potential incompatibility
        </h4>
        <p style={{ fontSize: 13.5, margin: 0, color: '#fcd34d' }}>
          {conflict.potential_incompatibility}
        </p>
      </div>

      <button
        type="button"
        className="detail-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
        {open ? 'Hide detail' : 'Show full detail'}
      </button>

      {open ? (
        <div className="detail-grid">
          <DetailItem label="Applicable conditions" value={conflict.applicable_conditions} />
          <DetailItem label="Territorial scope" value={conflict.territorial_scope} />
          <DetailItem label="Temporal applicability" value={conflict.temporal_applicability} />
          <DetailItem label="Responsible entities" value={conflict.responsible_entities} />
          <DetailItem label="Applicable exceptions" value={conflict.applicable_exceptions} />
          <DetailItem label="Reconciliation possibilities" value={conflict.reconciliation_possibilities} />
          <DetailItem label="Technical alternatives" value={conflict.technical_alternatives} />
          <DetailItem label="Residual legal uncertainty" value={conflict.residual_legal_uncertainty} />
        </div>
      ) : null}
    </article>
  );
}

export default function ConflictMatrix({ conflicts }: { conflicts: Conflict[] | undefined }) {
  const list = conflicts || [];
  const [filter, setFilter] = useState<string>('ALL');

  if (list.length === 0) {
    return (
      <EmptyState
        title="No conflicts classified"
        message="When agents detect incompatibilities between jurisdictions they appear here with classification, quotes and reconciliation options."
      />
    );
  }

  const counts = list.reduce<Record<string, number>>((acc, c) => {
    acc[c.classification] = (acc[c.classification] || 0) + 1;
    return acc;
  }, {});

  const visible = filter === 'ALL' ? list : list.filter((c) => c.classification === filter);

  return (
    <div className="stack">
      <div className="filter-bar">
        <div className="row" style={{ gap: 8 }}>
          <Scale size={16} aria-hidden="true" style={{ color: 'var(--red-bright)' }} />
          <span className="muted small tabular">{list.length} conflicts classified</span>
        </div>
        <div className="filter-pills" role="group" aria-label="Filter conflicts by classification">
          <button
            type="button"
            className={filter === 'ALL' ? 'filter-pill active' : 'filter-pill'}
            onClick={() => setFilter('ALL')}
          >
            All ({list.length})
          </button>
          {Object.entries(counts).map(([k, v]) => (
            <button
              key={k}
              type="button"
              className={filter === k ? 'filter-pill active' : 'filter-pill'}
              onClick={() => setFilter(k)}
            >
              {k.replace(/_/g, ' ').toLowerCase()} ({v})
            </button>
          ))}
        </div>
      </div>

      {visible.map((c) => (
        <ConflictCard key={c.conflict_id} conflict={c} />
      ))}
    </div>
  );
}
