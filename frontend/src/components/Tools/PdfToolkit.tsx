import React, { useState } from 'react';
import {
  downloadBlob,
  downloadDataUrl,
  imagesToPdf,
  mergePdfs,
  organizePdf,
  PdfImageOutput,
  pdfToImages,
  PdfToolResult,
  renderPdfThumbnails,
  splitPdf,
  stampPdf,
} from '../../utils/pdfTools';

type Mode = 'merge' | 'split' | 'organize' | 'to-images' | 'watermark' | 'images';

interface OrganizerPage {
  id: string;
  originalIndex: number;
  dataUrl: string;
  rotation: number;
  removed: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MODES: Array<{ id: Mode; label: string; hint: string }> = [
  { id: 'merge', label: 'Merge PDFs', hint: 'Combine multiple PDF files into one document.' },
  { id: 'split', label: 'Split / Extract', hint: 'Pick page ranges from a PDF and download them as a new PDF.' },
  { id: 'organize', label: 'Organize & Rotate', hint: 'Preview pages, reorder, rotate 90°, or delete pages before exporting.' },
  { id: 'to-images', label: 'PDF → Images', hint: 'Render every page (or a range) as high-resolution PNG or JPG images.' },
  { id: 'watermark', label: 'Watermark & Numbers', hint: 'Stamp custom text watermark and/or page numbers onto every page.' },
  { id: 'images', label: 'Images → PDF', hint: 'Turn JPG, PNG or WebP images into a single PDF — one image per page.' },
];

const PdfToolkit: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [mode, setMode] = useState<Mode>('merge');
  const [files, setFiles] = useState<File[]>([]);
  const [range, setRange] = useState('1-1');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfToolResult | null>(null);

  const [orgPages, setOrgPages] = useState<OrganizerPage[]>([]);

  const [imgFormat, setImgFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [imgScale, setImgScale] = useState(2);
  const [imgQuality, setImgQuality] = useState(0.9);
  const [imgRange, setImgRange] = useState('');
  const [renderedImages, setRenderedImages] = useState<PdfImageOutput[]>([]);

  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmOpacity, setWmOpacity] = useState(0.2);
  const [wmSize, setWmSize] = useState(48);
  const [wmColor, setWmColor] = useState('#1f4eff');
  const [wmAngle, setWmAngle] = useState(-35);
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [pageNumberStyle, setPageNumberStyle] = useState<'number' | 'page-of'>('page-of');
  const [pageNumberPosition, setPageNumberPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [pageNumberSize, setPageNumberSize] = useState(11);

  const accept =
    mode === 'images' ? 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp' : 'application/pdf,.pdf';
  const multiple = mode === 'merge' || mode === 'images';

  const switchMode = (next: Mode) => {
    setMode(next);
    setFiles([]);
    setResult(null);
    setError(null);
    setProgress(null);
    setRange('1-1');
    setOrgPages([]);
    setRenderedImages([]);
  };

  const handleFiles = async (picked: FileList | null) => {
    if (!picked || !picked.length) return;
    const arr = Array.from(picked);
    setFiles(arr);
    setResult(null);
    setError(null);
    setRenderedImages([]);
    setOrgPages([]);

    if (mode === 'organize' && arr[0]) {
      setBusy(true);
      setProgress('Rendering page previews...');
      try {
        const thumbs = await renderPdfThumbnails(arr[0], 240, (done, total) => {
          setProgress(`Rendering preview ${done} / ${total}...`);
        });
        setOrgPages(
          thumbs.map((t) => ({
            id: `p-${t.index}`,
            originalIndex: t.index,
            dataUrl: t.dataUrl,
            rotation: 0,
            removed: false,
          }))
        );
      } catch (err: any) {
        setError(err?.message || 'Could not load PDF previews.');
      } finally {
        setBusy(false);
        setProgress(null);
      }
    }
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

  const moveOrgPage = (index: number, direction: -1 | 1) => {
    setOrgPages((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setResult(null);
  };

  const rotateOrgPage = (id: string, delta: number) => {
    setOrgPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p))
    );
    setResult(null);
  };

  const toggleRemoveOrgPage = (id: string) => {
    setOrgPages((prev) => prev.map((p) => (p.id === id ? { ...p, removed: !p.removed } : p)));
    setResult(null);
  };

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setProgress(null);
    try {
      if (mode === 'to-images') {
        if (!files[0]) throw new Error('Choose a PDF file first.');
        const imgs = await pdfToImages(
          files[0],
          { format: imgFormat, scale: imgScale, quality: imgQuality, range: imgRange },
          (done, total) => setProgress(`Rendering page ${done} / ${total}...`)
        );
        setRenderedImages(imgs);
        onNotice(`Rendered ${imgs.length} image${imgs.length === 1 ? '' : 's'}`);
        return;
      }

      let output: PdfToolResult;
      if (mode === 'merge') {
        output = await mergePdfs(files);
      } else if (mode === 'split') {
        if (!files[0]) throw new Error('Choose a PDF file first.');
        output = await splitPdf(files[0], range);
      } else if (mode === 'organize') {
        if (!files[0]) throw new Error('Choose a PDF file first.');
        const plan = orgPages
          .filter((p) => !p.removed)
          .map((p) => ({ index: p.originalIndex, rotation: p.rotation }));
        output = await organizePdf(files[0], plan);
      } else if (mode === 'watermark') {
        if (!files[0]) throw new Error('Choose a PDF file first.');
        output = await stampPdf(files[0], {
          watermarkText: wmText,
          watermarkOpacity: wmOpacity,
          watermarkSize: wmSize,
          watermarkColor: wmColor,
          watermarkAngle: wmAngle,
          addPageNumbers,
          pageNumberStyle,
          pageNumberPosition,
          pageNumberSize,
        });
      } else {
        output = await imagesToPdf(files);
      }
      setResult(output);
      onNotice(output.info);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong while processing the PDF.');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const activeOrgCount = orgPages.filter((p) => !p.removed).length;
  const inputClass =
    'w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#059669] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">PDF Toolkit</h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Merge, split, organize, rotate, watermark, add page numbers, and convert PDF ↔ images — 100% in your browser.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#e8f8f1] text-[#059669] font-mono-meta text-[11px] font-semibold uppercase">
          100% Local · No Limit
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
              : mode === 'merge'
                ? 'Click to choose two or more PDF files'
                : 'Click to choose a PDF file'}
        </div>
        <div className="text-xs font-mono-meta text-[#888880] mt-1">
          Files are processed on your device — nothing is uploaded
        </div>
      </label>

      {files.length > 0 && mode !== 'organize' && (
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
              {multiple && files.length > 1 && (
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
            className={`${inputClass} max-w-xs font-mono-meta`}
          />
          <p className="text-[11px] font-mono-meta text-[#888880]">
            Use commas for single pages and hyphens for ranges.
          </p>
        </div>
      )}

      {mode === 'organize' && orgPages.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono-meta font-semibold uppercase text-[#5a5a55]">
              {activeOrgCount} of {orgPages.length} pages kept
            </span>
            <button
              type="button"
              onClick={() => setOrgPages((prev) => prev.map((p) => ({ ...p, rotation: (p.rotation + 90) % 360 })))}
              className="px-3 py-1 rounded-full text-[11px] font-mono-meta font-semibold uppercase border border-[#e2e2da] bg-white text-[#5a5a55] hover:border-[#059669] hover:text-[#059669] cursor-pointer"
            >
              Rotate All 90° ↻
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {orgPages.map((p, idx) => (
              <div
                key={p.id}
                className={`rounded-2xl border p-2.5 bg-white space-y-2 transition ${
                  p.removed ? 'border-[#ff3b1f]/40 opacity-50' : 'border-[#e2e2da]'
                }`}
              >
                <div className="h-36 rounded-xl bg-[#f6f6f2] flex items-center justify-center overflow-hidden">
                  <img
                    src={p.dataUrl}
                    alt={`Page ${p.originalIndex + 1}`}
                    style={{ transform: `rotate(${p.rotation}deg)` }}
                    className="max-h-32 max-w-full object-contain transition-transform shadow-sm"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-meta text-[#5a5a55]">
                  <span>Orig #{p.originalIndex + 1}</span>
                  <span>{p.rotation}°</span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    aria-label="Move left"
                    disabled={idx === 0}
                    onClick={() => moveOrgPage(idx, -1)}
                    className="h-7 flex-1 rounded-lg border border-[#e2e2da] text-xs hover:border-[#111111] disabled:opacity-30 cursor-pointer"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Rotate 90 degrees"
                    onClick={() => rotateOrgPage(p.id, 90)}
                    className="h-7 flex-1 rounded-lg border border-[#e2e2da] text-xs hover:border-[#059669] hover:text-[#059669] cursor-pointer"
                    title="Rotate 90° clockwise"
                  >
                    ↻
                  </button>
                  <button
                    type="button"
                    aria-label="Move right"
                    disabled={idx === orgPages.length - 1}
                    onClick={() => moveOrgPage(idx, 1)}
                    className="h-7 flex-1 rounded-lg border border-[#e2e2da] text-xs hover:border-[#111111] disabled:opacity-30 cursor-pointer"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    aria-label={p.removed ? 'Restore page' : 'Remove page'}
                    onClick={() => toggleRemoveOrgPage(p.id)}
                    className={`h-7 px-2 rounded-lg border text-[10px] font-mono-meta font-semibold uppercase cursor-pointer ${
                      p.removed
                        ? 'border-[#059669] text-[#059669] bg-[#e8f8f1]'
                        : 'border-[#e2e2da] text-[#ff3b1f] hover:border-[#ff3b1f]'
                    }`}
                  >
                    {p.removed ? 'Keep' : 'Del'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === 'to-images' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-[#e2e2da] bg-white p-4">
          <div>
            <label htmlFor="p2i-fmt" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
              Format
            </label>
            <select id="p2i-fmt" value={imgFormat} onChange={(e) => setImgFormat(e.target.value as 'image/png' | 'image/jpeg')} className={inputClass}>
              <option value="image/png">PNG (Sharp)</option>
              <option value="image/jpeg">JPG (Smaller)</option>
            </select>
          </div>
          <div>
            <label htmlFor="p2i-scale" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
              Resolution
            </label>
            <select id="p2i-scale" value={imgScale} onChange={(e) => setImgScale(Number(e.target.value))} className={inputClass}>
              <option value={1}>Standard (1x)</option>
              <option value={1.5}>Crisp (1.5x)</option>
              <option value={2}>High (2x)</option>
              <option value={3}>Ultra (3x)</option>
            </select>
          </div>
          <div>
            <label htmlFor="p2i-range" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
              Pages (optional)
            </label>
            <input
              id="p2i-range"
              value={imgRange}
              onChange={(e) => setImgRange(e.target.value)}
              placeholder="All pages (or 1-3)"
              className={`${inputClass} font-mono-meta`}
            />
          </div>
          {imgFormat === 'image/jpeg' && (
            <div>
              <label htmlFor="p2i-q" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                JPG Quality: {Math.round(imgQuality * 100)}%
              </label>
              <input
                id="p2i-q"
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={imgQuality}
                onChange={(e) => setImgQuality(Number(e.target.value))}
                className="w-full mt-3 accent-[#059669]"
              />
            </div>
          )}
        </div>
      )}

      {mode === 'watermark' && (
        <div className="grid md:grid-cols-2 gap-4 rounded-2xl border border-[#e2e2da] bg-white p-5">
          <div className="space-y-3">
            <div className="text-xs font-mono-meta font-semibold uppercase tracking-[0.08em] text-[#059669]">
              Watermark text
            </div>
            <input
              value={wmText}
              onChange={(e) => setWmText(e.target.value)}
              placeholder="e.g. CONFIDENTIAL or DRAFT (leave blank to skip)"
              className={inputClass}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono-meta text-[#5a5a55] mb-1">
                  Opacity: {Math.round(wmOpacity * 100)}%
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.05}
                  value={wmOpacity}
                  onChange={(e) => setWmOpacity(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-meta text-[#5a5a55] mb-1">
                  Font Size: {wmSize}px
                </label>
                <input
                  type="range"
                  min={18}
                  max={96}
                  step={2}
                  value={wmSize}
                  onChange={(e) => setWmSize(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-meta text-[#5a5a55] mb-1">
                  Angle: {wmAngle}°
                </label>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  step={5}
                  value={wmAngle}
                  onChange={(e) => setWmAngle(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-meta text-[#5a5a55] mb-1">Color</label>
                <input
                  type="color"
                  value={wmColor}
                  onChange={(e) => setWmColor(e.target.value)}
                  className="h-9 w-full rounded-xl border border-[#d6d6ce] bg-white cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-mono-meta font-semibold uppercase tracking-[0.08em] text-[#059669] cursor-pointer">
              <input
                type="checkbox"
                checked={addPageNumbers}
                onChange={(e) => setAddPageNumbers(e.target.checked)}
              />
              Add page numbers
            </label>
            <div className={`grid grid-cols-2 gap-3 ${!addPageNumbers ? 'opacity-40 pointer-events-none' : ''}`}>
              <div>
                <label className="block text-[11px] font-mono-meta text-[#5a5a55] mb-1">Style</label>
                <select
                  value={pageNumberStyle}
                  onChange={(e) => setPageNumberStyle(e.target.value as 'number' | 'page-of')}
                  className={inputClass}
                >
                  <option value="page-of">Page 1 of N</option>
                  <option value="number">1, 2, 3</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono-meta text-[#5a5a55] mb-1">Position</label>
                <select
                  value={pageNumberPosition}
                  onChange={(e) =>
                    setPageNumberPosition(e.target.value as 'bottom-center' | 'bottom-right' | 'top-right')
                  }
                  className={inputClass}
                >
                  <option value="bottom-center">Bottom Center</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="top-right">Top Right</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-mono-meta text-[#5a5a55] mb-1">
                  Size: {pageNumberSize}pt
                </label>
                <input
                  type="range"
                  min={8}
                  max={18}
                  value={pageNumberSize}
                  onChange={(e) => setPageNumberSize(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {progress && (
        <div className="rounded-xl border border-[#1f4eff]/25 bg-[#eef2ff] px-4 py-2.5 text-xs font-mono-meta text-[#1f4eff]">
          {progress}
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
          disabled={!files.length || busy || (mode === 'organize' && !activeOrgCount)}
          onClick={run}
          className="btn-cobalt px-7 py-3 text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {busy
            ? 'Processing...'
            : mode === 'merge'
              ? 'Merge PDFs'
              : mode === 'split'
                ? 'Extract Pages'
                : mode === 'organize'
                  ? `Export Organized PDF (${activeOrgCount} pages)`
                  : mode === 'to-images'
                    ? 'Convert to Images'
                    : mode === 'watermark'
                      ? 'Apply & Export PDF'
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

      {mode === 'to-images' && renderedImages.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono-meta font-semibold uppercase text-[#5a5a55]">
              {renderedImages.length} image{renderedImages.length === 1 ? '' : 's'} ready
            </span>
            <button
              type="button"
              onClick={() => {
                renderedImages.forEach((img, idx) => {
                  window.setTimeout(() => downloadDataUrl(img.dataUrl, img.fileName), idx * 180);
                });
                onNotice(`Downloading ${renderedImages.length} images...`);
              }}
              className="px-4 py-1.5 rounded-full text-xs font-mono-meta font-semibold uppercase bg-[#059669] text-white hover:bg-[#047857] cursor-pointer"
            >
              Download All ↓
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {renderedImages.map((img) => (
              <div key={img.pageNumber} className="rounded-2xl border border-[#e2e2da] bg-white p-3 space-y-2">
                <div className="rounded-xl bg-[#f6f6f2] p-2 flex items-center justify-center h-44 overflow-hidden">
                  <img src={img.dataUrl} alt={`PDF page ${img.pageNumber}`} className="max-h-40 max-w-full object-contain shadow-sm" />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-meta text-[#5a5a55]">
                  <span>Page {img.pageNumber} · {img.width}×{img.height}</span>
                  <span>{formatSize(img.sizeBytes)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    downloadDataUrl(img.dataUrl, img.fileName);
                    onNotice(`Downloaded ${img.fileName}`);
                  }}
                  className="w-full py-2 rounded-xl border border-[#e2e2da] text-xs font-mono-meta font-semibold uppercase text-[#111111] hover:border-[#059669] hover:text-[#059669] transition cursor-pointer"
                >
                  Download ↓
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfToolkit;
