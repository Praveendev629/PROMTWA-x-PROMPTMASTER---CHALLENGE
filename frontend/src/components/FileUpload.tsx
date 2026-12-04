import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import ErrorBanner from './ErrorBanner';
import Spinner from './Spinner';

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>;
  label?: string;
  hint?: string;
}

export default function FileUpload({ onUpload, label = 'Upload PDF document', hint }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setDone(null);
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are supported.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    setBusy(true);
    try {
      await onUpload(file);
      setDone(`Uploaded ${file.name}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      {error ? <ErrorBanner message={error} /> : null}
      {done ? <div className="success-banner">{done}</div> : null}
      <div className="field">
        <label htmlFor="file-upload-input">{label}</label>
        <div className="row" style={{ gap: 10 }}>
          <button
            type="button"
            className="btn"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <UploadCloud size={16} aria-hidden="true" />
            Choose PDF
          </button>
          {busy ? <Spinner label="Uploading…" /> : null}
        </div>
        <input
          id="file-upload-input"
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
          }}
        />
        {hint ? <p className="hint">{hint}</p> : <p className="hint">PDF only. Max size per backend limits.</p>}
      </div>
    </div>
  );
}
