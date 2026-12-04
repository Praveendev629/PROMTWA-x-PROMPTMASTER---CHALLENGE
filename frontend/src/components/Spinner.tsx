interface SpinnerProps {
  label?: string;
  large?: boolean;
}

export default function Spinner({ label, large }: SpinnerProps) {
  return (
    <span className="row" role="status" aria-live="polite">
      <span className={large ? 'spinner spinner-lg' : 'spinner'} aria-hidden="true" />
      {label ? <span className="muted small">{label}</span> : null}
    </span>
  );
}
