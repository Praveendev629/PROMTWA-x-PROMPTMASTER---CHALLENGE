import type { ConflictClassification, RunStatus } from '../types/api';

const CLASS_LABELS: Record<string, { cls: string; text: string }> = {
  DIRECT_CONFLICT: { cls: 'badge-red', text: 'Direct conflict' },
  APPARENT_CONFLICT: { cls: 'badge-amber', text: 'Apparent conflict' },
  CONDITIONAL_CONFLICT: { cls: 'badge-violet', text: 'Conditional conflict' },
  NO_CONFLICT_ESTABLISHED: { cls: 'badge-green', text: 'No conflict established' },
  INSUFFICIENT_EVIDENCE: { cls: 'badge-grey', text: 'Insufficient evidence' },
};

export function ClassificationBadge({ value }: { value: ConflictClassification | string }) {
  const meta = CLASS_LABELS[value] || { cls: 'badge-grey', text: value };
  return <span className={`badge ${meta.cls}`}>{meta.text}</span>;
}

const STATUS_MAP: Record<string, { cls: string; text: string }> = {
  completed: { cls: 'badge-green', text: 'Completed' },
  running: { cls: 'badge-blue', text: 'Running' },
  pending: { cls: 'badge-blue', text: 'Pending' },
  failed: { cls: 'badge-red', text: 'Failed' },
  ok: { cls: 'badge-green', text: 'OK' },
  error: { cls: 'badge-red', text: 'Error' },
  skipped: { cls: 'badge-grey', text: 'Skipped' },
};

export function StatusBadge({ value }: { value: RunStatus | string }) {
  const meta = STATUS_MAP[value] || { cls: 'badge-grey', text: value };
  return <span className={`badge ${meta.cls}`}>{meta.text}</span>;
}

const VERIFY_MAP: Record<string, { cls: string; text: string }> = {
  verified: { cls: 'badge-green', text: 'Verified' },
  evidence_supported: { cls: 'badge-green', text: 'Evidence supported' },
  quote_match: { cls: 'badge-green', text: 'Quote matched' },
  partial: { cls: 'badge-amber', text: 'Partial match' },
  unverified: { cls: 'badge-amber', text: 'Unverified' },
  mismatch: { cls: 'badge-red', text: 'Mismatch' },
  not_found: { cls: 'badge-red', text: 'Not found' },
  requires_review: { cls: 'badge-violet', text: 'Requires review' },
};

export default function VerificationBadge({ value }: { value: string | null | undefined }) {
  const key = (value || 'unverified').toLowerCase();
  const meta = VERIFY_MAP[key] || { cls: 'badge-grey', text: value || 'Unknown' };
  return <span className={`badge ${meta.cls}`}>{meta.text}</span>;
}
