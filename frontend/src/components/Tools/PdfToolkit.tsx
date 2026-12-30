import React, { useState } from 'react';
import {
  downloadBlob,
  imagesToPdf,
  mergePdfs,
  PdfToolResult,
  splitPdf,
} from '../../utils/pdfTools';

type Mode = 'merge' | 'split' | 'images';

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MODES: Array<{ id: Mode; label: string; hint: string }> = [
  { id: 'merge', label: 'Merge PDFs', hint: 'Combine multiple PDF files into one document.' },
  { id: 'split', label: 'Split / Extract Pages', hint: 'Pick page ranges from a PDF and download them as a new PDF.' },
  { id: 'images', label: 'Images to PDF', hint: 'Turn JPG, PNG or WebP images into a single PDF — one image per page.' },
];

const PdfToolkit: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [mode, setMode] = useState<Mode>('merge');
  const [files, setFiles] = useState<File[]>([]);
  const [range, setRange] = useState('1-1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfToolResult | null>(null);

  const accept =
    mode === 'images' ? 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp' : 'application/pdf,.pdf';
  const multiple = mode !== 'split';

  const switchMode = (next: Mode) => {
    setMode(next);
    setFiles([]);
    setResult(null);
    setError(null);
    setRange('1-1');
  };

  const handleFiles = (picked: FileList | null) => {
    if (!picked || !picked.length) return;
    const arr = Array.from(picked);
    setFiles(arr);
    setResult(null);
    setError(null);
  };

  const moveFile = (index: number, direction: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      let output: PdfToolResult;
      if (mode === 'merge') output = await mergePdfs(files);
      else if (mode === 'split') {
        if (!files[0]) throw new Error('Choose a PDF file first.');
        output = await splitPdf(files[0], range);
      } else output = await imagesToPdf(files);
      setResult(output);
      onNotice(output.info);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong while processing the PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">PDF Toolkit</h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Merge, split and convert images to PDF — everything stays inside your browser.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#e8f8f1] text-[#059669] font-mono-meta text-[11px] font-semibold uppercase">
          100% Local
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id)}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              mode === m.id
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#059669] hover:text-[#059669]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <p className="text-xs font-mono-meta text-[#777770]">
        {MODES.find((m) => m.id === mode)?.hint}
      </p>

      <label className="block rounded-2xl border-2 border-dashed border-[#c8c8be] bg-[#f6f6f2] hover:border-[#059669] transition-all p-8 text-center cursor-pointer">
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="font-display text-lg sm:text-xl font-bold text-[#111111]">
          {files.length
            ? `${files.length} file${files.length === 1 ? '' : 's'} selected — click to change`
            : mode === 'images'
              ? 'Click to choose images (JPG, PNG, WebP)'
              : mode === 'split'
                ? 'Click to choose a PDF file'
                : 'Click to choose two or more PDF files'}
        </div>
        <div className="text-xs font-mono-meta text-[#888880] mt-1">
          Files are processed on your device — nothing is uploaded
        </div>
      </label>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#e2e2da] bg-white px-4 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#111111] truncate">{file.name}</div>
                <div className="text-[11px] font-mono-meta text-[#888880]">{formatSize(file.size)}</div>
              </div>
              {mode !== 'split' && files.length > 1 && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={idx === 0}
                    onClick={() => moveFile(idx, -1)}
                    className="h-7 w-7 rounded-full border border-[#e2e2da] text-xs text-[#5a5a55] hover:border-[#111111] hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={idx === files.length - 1}
                    onClick={() => moveFile(idx, 1)}
                    className="h-7 w-7 rounded-full border border-[#e2e2da] text-xs text-[#5a5a55] hover:border-[#111111] hover:text-[#111111] disabled:opacity-30 cursor-pointer"
                  >
                    ↓
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {mode === 'split' && (
        <div className="space-y-2">
          <label htmlFor="pdf-range" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55]">
            Pages to extract
          </label>
          <input
            id="pdf-range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            placeholder="e.g. 1-3 or 2,4-6"
            className="w-full max-w-xs rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#059669] focus:outline-none font-mono-meta"
          />
          <p className="text-[11px] font-mono-meta text-[#888880]">
            Use commas for single pages and hyphens for ranges.
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-3 text-xs text-[#c8230b]">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!files.length || busy}
          onClick={run}
          className="btn-cobalt px-7 py-3 text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {busy
            ? 'Processing...'
            : mode === 'merge'
              ? 'Merge PDFs'
              : mode === 'split'
                ? 'Extract Pages'
                : 'Convert to PDF'}
        </button>
        {result && (
          <button
            type="button"
            onClick={() => {
              downloadBlob(result.blob, result.fileName);
              onNotice(`Downloaded ${result.fileName}`);
            }}
            className="px-7 py-3 rounded-full text-sm font-semibold bg-[#059669] text-white hover:bg-[#047857] transition cursor-pointer"
          >
            Download {result.fileName} ↓
          </button>
        )}
      </div>

      {result && (
        <div className="rounded-xl border border-[#059669]/30 bg-[#e8f8f1] px-4 py-3 text-xs font-mono-meta text-[#047857]">
          ✓ {result.info} · {formatSize(result.blob.size)}
        </div>
      )}
    </div>
  );
};

export default PdfToolkit;
