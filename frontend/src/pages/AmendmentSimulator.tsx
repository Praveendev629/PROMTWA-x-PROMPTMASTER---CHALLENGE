import { useState, type FormEvent } from 'react';
import { FlaskConical, Send } from 'lucide-react';
import { apiPost } from '../services/api';
import type { AmendmentResult, RunDetail } from '../types/api';
import ErrorBanner from '../components/ErrorBanner';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

interface Props {
  run: RunDetail;
}

function DiffColumn({
  title,
  lines,
}: {
  title: string;
  lines: { line: string; kind: string }[];
}) {
  return (
    <div className="diff-col">
      <h4>{title}</h4>
      <div className="diff-box">
        {lines.map((l, i) => (
          <span key={i} className={`diff-line ${l.kind === 'add' ? 'add' : l.kind === 'del' ? 'del' : ''}`}>
            {l.line}
            {'\n'}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function AmendmentSimulator({ run }: Props) {
  const evidence = run.evidence || [];
  const [sectionId, setSectionId] = useState('');
  const [simulatedText, setSimulatedText] = useState('');
  const [label, setLabel] = useState('');
  const [rationale, setRationale] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AmendmentResult | null>(null);

  if (evidence.length === 0) {
    return (
      <EmptyState
        title="No evidence available to amend"
        message="The simulator edits statutory sections retrieved during the run. Complete an analysis with evidence first."
      />
    );
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!sectionId) next.section = 'Select a section to simulate a change against.';
    if (!simulatedText.trim()) next.text = 'Provide the simulated statutory text.';
    else if (simulatedText.trim().length < 20) next.text = 'Simulated text must be at least 20 characters.';
    if (!label.trim()) next.label = 'Give the amendment a short label.';
    if (!rationale.trim()) next.rationale = 'Explain why this change is being simulated.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setResult(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const data = await apiPost<AmendmentResult>(`/api/runs/${run.id}/amendments`, {
        section_id: sectionId,
        simulated_text: simulatedText.trim(),
        label: label.trim(),
        rationale: rationale.trim(),
      });
      setResult(data);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Simulation failed');
    } finally {
      setBusy(false);
    }
  }

  const selected = evidence.find((s) => s.section_id === sectionId);
  const oldText = result?.amendment?.old_text ?? selected?.exact_text ?? '';
  const newText = result?.amendment?.new_text ?? simulatedText;

  const oldLines = oldText.split('\n').map((line) => ({
    line,
    kind: newText.split('\n').includes(line) ? 'ctx' : 'del',
  }));
  const newLines = newText.split('\n').map((line) => ({
    line,
    kind: oldText.split('\n').includes(line) ? 'ctx' : 'add',
  }));

  return (
    <div className="stack">
      <div className="sim-banner" role="note">
        HYPOTHETICAL SIMULATION — NOT ACTUAL LEGISLATION
      </div>

      <div className="panel" style={{ maxWidth: 780 }}>
        <div className="section-title">
          <FlaskConical size={16} aria-hidden="true" /> Regulatory change simulator
        </div>
        <p className="muted small">
          Model a change to a retrieved statute and measure its blast radius across
          obligations, conflicts and architecture controls in this run.
        </p>

        {formError ? <ErrorBanner message={formError} /> : null}

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="amend-section">Statutory section</label>
            <select
              id="amend-section"
              className="input"
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              aria-invalid={!!errors.section}
            >
              <option value="">Select a section from run evidence…</option>
              {evidence.map((s) => (
                <option key={s.section_id} value={s.section_id}>
                  {s.jurisdiction} · {s.instrument} § {s.section_number} — {s.heading || s.section_id}
                </option>
              ))}
            </select>
            {errors.section ? <p className="field-error">{errors.section}</p> : null}
          </div>

          <div className="field">
            <label htmlFor="amend-label">Amendment label</label>
            <input
              id="amend-label"
              className="input"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Extend retention limit to 36 months"
              aria-invalid={!!errors.label}
            />
            {errors.label ? <p className="field-error">{errors.label}</p> : null}
          </div>

          <div className="field">
            <label htmlFor="amend-text">Simulated text</label>
            <textarea
              id="amend-text"
              className="input"
              value={simulatedText}
              onChange={(e) => setSimulatedText(e.target.value)}
              placeholder="Paste the full text of the section as it would read after the simulated amendment…"
              style={{ minHeight: 140 }}
              aria-invalid={!!errors.text}
            />
            {errors.text ? (
              <p className="field-error">{errors.text}</p>
            ) : (
              <p className="hint">Minimum 20 characters.</p>
            )}
          </div>

          <div className="field">
            <label htmlFor="amend-rationale">Rationale</label>
            <textarea
              id="amend-rationale"
              className="input"
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Why is this change being evaluated?"
              style={{ minHeight: 80 }}
              aria-invalid={!!errors.rationale}
            />
            {errors.rationale ? <p className="field-error">{errors.rationale}</p> : null}
          </div>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? <Spinner /> : <Send size={16} aria-hidden="true" />}
            {busy ? 'Simulating…' : 'Run simulation'}
          </button>
        </form>
      </div>

      {result ? (
        <div className="stack">
          <div className="sim-banner" role="note">
            HYPOTHETICAL SIMULATION — NOT ACTUAL LEGISLATION
          </div>

          <div className="panel">
            <div className="row-between" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{result.amendment.label}</h3>
              <span className="badge badge-amber">
                {new Date(result.amendment.created_at).toLocaleString()}
              </span>
            </div>
            <p className="mono faint small">{result.amendment.section_id}</p>

            <div className="diff-grid" style={{ marginTop: 12 }}>
              <DiffColumn title={`Before — ${result.amendment.section_id}`} lines={oldLines} />
              <DiffColumn title="After — simulated" lines={newLines} />
            </div>
            <p className="faint small" style={{ marginTop: 8 }}>
              Green = added by the simulation, red = removed, plain = unchanged.
            </p>
          </div>

          <div className="panel">
            <div className="section-title">Impact report</div>
            <p style={{ whiteSpace: 'pre-wrap' }}>{result.impact.impact_report}</p>
            <div className="grid-2" style={{ marginTop: 12 }}>
              <ImpactList title="Changed sections" items={result.impact.changed_sections} />
              <ImpactList title="Affected obligations" items={result.impact.affected_obligations} />
              <ImpactList title="Affected conflicts" items={result.impact.affected_conflicts} />
              <ImpactList title="Affected controls" items={result.impact.affected_controls} />
              <ImpactList title="Agents to re-run" items={result.impact.rerun_agents} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ImpactList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="detail-item">
      <h4>{title}</h4>
      {items && items.length > 0 ? (
        <ul className="list-plain">
          {items.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      ) : (
        <p className="faint small" style={{ margin: 0 }}>
          None
        </p>
      )}
    </div>
  );
}
