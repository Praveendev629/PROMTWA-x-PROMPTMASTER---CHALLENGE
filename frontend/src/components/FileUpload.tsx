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
  const [dragOver, setDragOver] = useState(false);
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
      <div className="field" style={{ marginBottom: 0 }}>
        <label htmlFor="file-upload-input">{label}</label>
        <div
          role="button"
          tabIndex={busy ? -1 : 0}
          aria-disabled={busy}
          aria-label={`${label}. Drop a PDF or press Enter to browse.`}
          className={dragOver ? 'dropzone drag-active' : 'dropzone'}
          onClick={() => !busy && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (!busy && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (!busy) void handleFile(e.dataTransfer.files?.[0]);
          }}
        >
          <div className="dropzone-icon" aria-hidden="true">
            <UploadCloud size={20} />
          </div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>
            {busy ? 'Uploading and indexing statutory sections…' : 'Drop a statutory PDF here, or click to browse'}
          </div>
          <div className="hint" style={{ marginTop: 0 }}>
            {hint || 'PDF only. Sections are parsed, checksummed and indexed for evidence retrieval.'}
          </div>
          <div style={{ marginTop: 12 }}>
            <span className="btn btn-sm" aria-hidden="true">
              {busy ? <Spinner label="Uploading…" /> : (
                <>
                  <UploadCloud size={14} />
                  Choose PDF
                </>
              )}
            </span>
          </div>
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
      </div>
    </div>
  );
}
