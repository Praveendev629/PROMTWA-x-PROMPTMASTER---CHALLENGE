import { AlertTriangle, XCircle } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <XCircle size={16} aria-hidden="true" />
      <div style={{ flex: 1 }}>
        <span>{message}</span>
      </div>
      {onRetry ? (
        <button type="button" className="btn btn-sm" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function WarningBanner({ message }: { message: string }) {
  return (
    <div className="error-banner" role="alert" style={{ background: '#2a2110', borderColor: '#5c4a1e', color: '#fcd34d' }}>
      <AlertTriangle size={16} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
