import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, ShieldAlert, ArrowRightLeft, ListChecks, ExternalLink } from 'lucide-react';
import type { ArchitectureSpec, ArchControl } from '../types/api';
import ArchitectureFlow from '../diagrams/ArchitectureFlow';
import EmptyState from '../components/EmptyState';

interface Props {
  spec: ArchitectureSpec | undefined;
  onShowEvidence?: (sectionId: string) => void;
}

function ControlCard({
  control,
  onShowEvidence,
}: {
  control: ArchControl;
  onShowEvidence?: (sectionId: string) => void;
}) {
  return (
    <article className="control-card">
      <div className="row-between" style={{ marginBottom: 8 }}>
        <h4 style={{ margin: 0, fontSize: 14.5 }}>{control.name}</h4>
        <span className="badge badge-grey mono">{control.control_id}</span>
      </div>

      <div className="detail-item" style={{ marginBottom: 10 }}>
        <h4>Problem addressed</h4>
        <p>{control.problem_addressed}</p>
      </div>

      <div className="detail-item" style={{ marginBottom: 10 }}>
        <h4>Statutory evidence</h4>
        <div className="row" style={{ gap: 6 }}>
          {(control.statutory_evidence || []).map((sid) => (
            <button
              key={sid}
              type="button"
              className="chip"
              onClick={() => onShowEvidence?.(sid)}
              title={`Show evidence ${sid}`}
            >
              <ExternalLink size={11} aria-hidden="true" />
              {sid}
            </button>
          ))}
          {(control.statutory_evidence || []).length === 0 ? (
            <span className="faint small">None linked</span>
          ) : null}
        </div>
      </div>

      <div className="detail-item" style={{ marginBottom: 10 }}>
        <h4>Implementation</h4>
        <p>{control.implementation}</p>
      </div>

      {control.limitations ? (
        <div className="detail-item" style={{ marginBottom: 10 }}>
          <h4>Limitations</h4>
          <p>{control.limitations}</p>
        </div>
      ) : null}

      {control.residual_uncertainty ? (
        <div className="detail-item">
          <h4>Residual uncertainty</h4>
          <p>{control.residual_uncertainty}</p>
        </div>
      ) : null}
    </article>
  );
}

export default function ArchitectureStudio({ spec, onShowEvidence }: Props) {
  const [showText, setShowText] = useState(true);

  if (!spec || !spec.nodes || spec.nodes.length === 0) {
    return (
      <EmptyState
        title="No architecture produced"
        message="The architecture studio renders once agents generate a control architecture for this run."
      />
    );
  }

  const ariaLabel = `Architecture diagram with ${spec.nodes.length} nodes and ${
    spec.edges?.length ?? 0
  } connections. ${spec.summary || ''}`;

  return (
    <div className="stack">
      <div className="panel panel-accent">
        <div className="section-title">
          <GitBranch size={16} aria-hidden="true" /> Architecture studio
        </div>
        <p className="muted small" style={{ marginBottom: 12 }}>
          {spec.summary}
        </p>
        <ArchitectureFlow nodes={spec.nodes} edges={spec.edges || []} ariaLabel={ariaLabel} />
        <div className="flow-legend">
          <span>
            <span className="legend-dot" style={{ background: '#22c55e' }} />
            Storage
          </span>
          <span>
            <span className="legend-dot" style={{ background: '#f59e0b' }} />
            Control
          </span>
          <span>
            <span className="legend-dot" style={{ background: '#e01b2e' }} />
            Service
          </span>
          <span>
            <span className="legend-dot" style={{ background: '#8b3dff' }} />
            Actor
          </span>
          <span className="faint" style={{ marginLeft: 'auto' }}>
            Drag nodes to inspect topology
          </span>
        </div>
      </div>

      <div className="panel">
        <div className="section-title">
          <ListChecks size={16} aria-hidden="true" /> Controls ({spec.controls?.length ?? 0})
        </div>
        {spec.controls && spec.controls.length > 0 ? (
          <div className="grid-2">
            {spec.controls.map((c) => (
              <ControlCard key={c.control_id} control={c} onShowEvidence={onShowEvidence} />
            ))}
          </div>
        ) : (
          <p className="muted small">No controls were specified for this architecture.</p>
        )}
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="section-title">
            <ArrowRightLeft size={16} aria-hidden="true" /> Data flows
          </div>
          {spec.data_flows && spec.data_flows.length > 0 ? (
            <ul className="list-plain">
              {spec.data_flows.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          ) : (
            <p className="muted small">No data flows documented.</p>
          )}
        </div>

        <div className="panel">
          <div className="section-title">
            <ShieldAlert size={16} aria-hidden="true" /> Residual risks
          </div>
          {spec.residual_risks && spec.residual_risks.length > 0 ? (
            <ul className="list-plain">
              {spec.residual_risks.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          ) : (
            <p className="muted small">No residual risks documented.</p>
          )}
        </div>
      </div>

      {onShowEvidence ? (
        <p className="muted small" style={{ margin: 0 }}>
          Click any statutory evidence chip to jump to the quoted section in the{' '}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '0 4px' }}
            onClick={() => onShowEvidence(spec.controls?.[0]?.statutory_evidence?.[0] || '')}
          >
            Evidence tab
          </button>
          .
        </p>
      ) : (
        <p className="muted small" style={{ margin: 0 }}>
          <Link to="/corpus">Browse the corpus</Link> to inspect referenced instruments.
        </p>
      )}

      {showText ? (
        <div className="panel panel-2">
          <div className="row-between">
            <h4 style={{ margin: 0 }}>Accessibility summary</h4>
            <button type="button" className="btn btn-sm" onClick={() => setShowText(false)}>
              Hide
            </button>
          </div>
          <p className="muted small" style={{ marginTop: 8, marginBottom: 0 }}>
            {ariaLabel}
          </p>
        </div>
      ) : (
        <button type="button" className="btn btn-sm" onClick={() => setShowText(true)}>
          Show accessibility summary
        </button>
      )}
    </div>
  );
}
