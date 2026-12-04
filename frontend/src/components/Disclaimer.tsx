export const DISCLAIMER_TEXT =
  'LexForge provides preliminary compliance-engineering drafts and regulatory research assistance. It does not constitute formal legal advice, replace qualified legal counsel, or guarantee regulatory compliance. All legal interpretations and implementation decisions require appropriate professional review.';

export default function Disclaimer({ compact }: { compact?: boolean }) {
  return (
    <p
      className={compact ? 'small' : ''}
      style={{ color: 'var(--text-faint)', maxWidth: 860, lineHeight: 1.65, margin: 0 }}
    >
      {DISCLAIMER_TEXT}
    </p>
  );
}
