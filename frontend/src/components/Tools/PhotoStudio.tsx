import React, { useEffect, useRef, useState } from 'react';

type StudioMode = 'passport' | 'bulk';

interface PhotoPreset {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
  note: string;
}

const PRESETS: PhotoPreset[] = [
  { id: 'nepal-passport', label: 'Nepal Passport / MRP', widthMm: 35, heightMm: 45, note: '35 × 45 mm' },
  { id: 'us-visa', label: 'US Visa / DV Lottery', widthMm: 51, heightMm: 51, note: '2 × 2 in (51 × 51 mm)' },
  { id: 'schengen', label: 'Schengen / EU / India', widthMm: 35, heightMm: 45, note: '35 × 45 mm' },
  { id: 'loksewa', label: 'Loksewa / Form Square', widthMm: 35, heightMm: 35, note: '35 × 35 mm' },
];

const DPI = 300;
const mmToPx = (mm: number) => Math.round((mm / 25.4) * DPI);

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function downloadDataUrl(dataUrl: string, fileName: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const PassportMaker: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [presetId, setPresetId] = useState('nepal-passport');
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [copies, setCopies] = useState<6 | 8 | 12>(8);
  const [borderLine, setBorderLine] = useState(true);

  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0];

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        setImgObj(img);
        setImgSrc(url);
        setZoom(1);
        setOffsetX(0);
        setOffsetY(0);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  const drawSingle = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);
    if (!imgObj) return;

    const baseScale = Math.max(w / imgObj.width, h / imgObj.height);
    const drawW = imgObj.width * baseScale * zoom;
    const drawH = imgObj.height * baseScale * zoom;
    const maxShiftX = Math.max(0, (drawW - w) / 2);
    const maxShiftY = Math.max(0, (drawH - h) / 2);
    const dx = (w - drawW) / 2 + (offsetX / 50) * maxShiftX;
    const dy = (h - drawH) / 2 + (offsetY / 50) * maxShiftY;
    ctx.drawImage(imgObj, dx, dy, drawW, drawH);
  };

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const aspect = preset.widthMm / preset.heightMm;
    const w = 280;
    const h = Math.round(w / aspect);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawSingle(ctx, w, h);
    if (imgObj) {
      ctx.save();
      ctx.strokeStyle = 'rgba(31,78,255,0.35)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.44, w * 0.27, h * 0.29, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgObj, zoom, offsetX, offsetY, bgColor, preset.widthMm, preset.heightMm]);

  const exportSingle = (format: 'image/jpeg' | 'image/png') => {
    if (!imgObj) return;
    const w = mmToPx(preset.widthMm);
    const h = mmToPx(preset.heightMm);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawSingle(ctx, w, h);
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const name = `${preset.id}-${preset.widthMm}x${preset.heightMm}mm.${ext}`;
    downloadDataUrl(canvas.toDataURL(format, 0.95), name);
    onNotice(`Downloaded ${name} (${w}×${h}px @ 300 DPI)`);
  };

  const exportA4Sheet = () => {
    if (!imgObj) return;
    const a4W = 2480;
    const a4H = 3508;
    const sheet = document.createElement('canvas');
    sheet.width = a4W;
    sheet.height = a4H;
    const ctx = sheet.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, a4W, a4H);

    const pw = mmToPx(preset.widthMm);
    const ph = mmToPx(preset.heightMm);
    const single = document.createElement('canvas');
    single.width = pw;
    single.height = ph;
    const sctx = single.getContext('2d');
    if (!sctx) return;
    drawSingle(sctx, pw, ph);

    const gap = mmToPx(6);
    const maxCols = Math.max(1, Math.floor((a4W - mmToPx(16) + gap) / (pw + gap)));
    const cols = Math.min(maxCols, copies === 6 ? 3 : 4);
    const rows = Math.ceil(copies / cols);
    const totalW = cols * pw + (cols - 1) * gap;
    const totalH = rows * ph + (rows - 1) * gap;
    const startX = Math.round((a4W - totalW) / 2);
    const startY = Math.max(mmToPx(14), Math.round((a4H - totalH) / 2));

    let placed = 0;
    for (let r = 0; r < rows && placed < copies; r += 1) {
      for (let c = 0; c < cols && placed < copies; c += 1) {
        const x = startX + c * (pw + gap);
        const y = startY + r * (ph + gap);
        ctx.drawImage(single, x, y);
        if (borderLine) {
          ctx.strokeStyle = '#9ca3af';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, pw, ph);
        }
        placed += 1;
      }
    }

    const name = `${preset.id}-A4-${copies}-photos.jpg`;
    downloadDataUrl(sheet.toDataURL('image/jpeg', 0.94), name);
    onNotice(`Downloaded A4 print sheet (${copies} photos @ 300 DPI)`);
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPresetId(p.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-mono-meta font-semibold border transition cursor-pointer ${
                  presetId === p.id
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="block rounded-2xl border-2 border-dashed border-[#c8c8be] bg-[#f6f6f2] hover:border-[#1f4eff] transition-all p-7 text-center cursor-pointer">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <div className="font-display text-lg font-bold text-[#111111]">
              {imgSrc ? 'Click to replace photo' : 'Upload a portrait photo (JPG, PNG, WebP)'}
            </div>
            <div className="text-xs font-mono-meta text-[#888880] mt-1">
              Target size: {preset.note} ({mmToPx(preset.widthMm)} × {mmToPx(preset.heightMm)} px @ 300 DPI)
            </div>
          </label>

          <div className="grid sm:grid-cols-2 gap-4 rounded-2xl border border-[#e2e2da] bg-white p-4">
            <div>
              <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Zoom: {zoom.toFixed(2)}×
              </label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#1f4eff]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Background Color
              </label>
              <div className="flex items-center gap-2">
                {['#ffffff', '#e8f1fb', '#dbeafe', '#f3f4f6'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Set background ${c}`}
                    onClick={() => setBgColor(c)}
                    className={`h-7 w-7 rounded-full border cursor-pointer ${
                      bgColor === c ? 'border-[#1f4eff] ring-2 ring-[#1f4eff]/30' : 'border-[#c8c8be]'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-7 w-9 rounded border border-[#c8c8be] bg-white cursor-pointer"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Horizontal Position
              </label>
              <input
                type="range"
                min={-50}
                max={50}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-full accent-[#1f4eff]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Vertical Position
              </label>
              <input
                type="range"
                min={-50}
                max={50}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-full accent-[#1f4eff]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                A4 Sheet Copies
              </label>
              <select
                value={copies}
                onChange={(e) => setCopies(Number(e.target.value) as 6 | 8 | 12)}
                className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3 py-2 text-sm text-[#111111]"
              >
                <option value={6}>6 photos on A4</option>
                <option value={8}>8 photos on A4</option>
                <option value={12}>12 photos on A4</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs font-mono-meta text-[#5a5a55] pt-5 cursor-pointer">
              <input type="checkbox" checked={borderLine} onChange={(e) => setBorderLine(e.target.checked)} />
              Draw thin cut lines on A4 sheet
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-5 flex flex-col items-center gap-4">
          <canvas
            ref={previewRef}
            className="rounded-xl border border-[#d6d6ce] shadow-md bg-white max-w-full"
          />
          <p className="text-[11px] font-mono-meta text-[#888880] text-center">
            Blue dashed oval is an alignment guide only — it will not appear in downloaded files.
          </p>
          <div className="flex flex-wrap justify-center gap-2 w-full">
            <button
              type="button"
              disabled={!imgObj}
              onClick={() => exportSingle('image/jpeg')}
              className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase disabled:opacity-40 cursor-pointer"
            >
              Single JPG
            </button>
            <button
              type="button"
              disabled={!imgObj}
              onClick={() => exportSingle('image/png')}
              className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase disabled:opacity-40 cursor-pointer"
            >
              Single PNG
            </button>
            <button
              type="button"
              disabled={!imgObj}
              onClick={exportA4Sheet}
              className="w-full py-3 rounded-full text-xs font-mono-meta font-semibold uppercase bg-[#059669] text-white hover:bg-[#047857] disabled:opacity-40 transition cursor-pointer"
            >
              Download A4 Print Sheet ({copies} Photos) ↓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ConvertedBulkItem {
  name: string;
  originalBytes: number;
  newBytes: number;
  dataUrl: string;
  width: number;
  height: number;
}

const BulkConverter: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(0.85);
  const [maxWidth, setMaxWidth] = useState(0);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<ConvertedBulkItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const convertAll = async () => {
    if (!files.length || busy) return;
    setBusy(true);
    setError(null);
    setItems([]);
    const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    try {
      const out: ConvertedBulkItem[] = [];
      for (const file of files) {
        const bitmap = await createImageBitmap(file);
        const scale = maxWidth > 0 && bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
        const w = Math.max(1, Math.round(bitmap.width * scale));
        const h = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(bitmap, 0, 0, w, h);
        // Re-encoding through canvas automatically strips EXIF / GPS / camera metadata.
        const blob: Blob = await new Promise((resolve, reject) =>
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Encoding failed.'))), format, quality)
        );
        const dataUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ''));
          r.readAsDataURL(blob);
        });
        const base = file.name.replace(/\.[^.]+$/, '') || 'image';
        out.push({
          name: `${base}-clean.${ext}`,
          originalBytes: file.size,
          newBytes: blob.size,
          dataUrl,
          width: w,
          height: h,
        });
      }
      setItems(out);
      onNotice(`Converted & stripped metadata from ${out.length} image${out.length === 1 ? '' : 's'}`);
    } catch (err: any) {
      setError(err?.message || 'Could not convert images.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#059669]/25 bg-[#e8f8f1] px-4 py-3 text-xs text-[#047857]">
        <strong>Privacy Bonus:</strong> Converting through your browser canvas automatically removes hidden EXIF metadata (GPS location, camera model, timestamps).
      </div>

      <label className="block rounded-2xl border-2 border-dashed border-[#c8c8be] bg-[#f6f6f2] hover:border-[#1f4eff] transition-all p-7 text-center cursor-pointer">
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            setFiles(Array.from(e.target.files || []));
            setItems([]);
          }}
        />
        <div className="font-display text-lg font-bold text-[#111111]">
          {files.length
            ? `${files.length} image${files.length === 1 ? '' : 's'} selected — click to change`
            : 'Select multiple images (JPG, PNG, WebP)'}
        </div>
        <div className="text-xs font-mono-meta text-[#888880] mt-1">
          Convert in bulk &amp; strip EXIF/GPS metadata — zero upload
        </div>
      </label>

      <div className="grid sm:grid-cols-3 gap-4 rounded-2xl border border-[#e2e2da] bg-white p-4">
        <div>
          <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Output Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as 'image/webp' | 'image/jpeg' | 'image/png')}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3 py-2 text-sm text-[#111111]"
          >
            <option value="image/webp">WebP (Smallest)</option>
            <option value="image/jpeg">JPG (Universal)</option>
            <option value="image/png">PNG (Lossless)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Max Width (0 = original)
          </label>
          <input
            type="number"
            min={0}
            step={100}
            value={maxWidth}
            onChange={(e) => setMaxWidth(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3 py-2 text-sm text-[#111111]"
          />
        </div>
        <div className={format === 'image/png' ? 'opacity-40 pointer-events-none' : ''}>
          <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Quality: {Math.round(quality * 100)}%
          </label>
          <input
            type="range"
            min={0.4}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full mt-2 accent-[#1f4eff]"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-3 text-xs text-[#c8230b]">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!files.length || busy}
          onClick={convertAll}
          className="btn-cobalt px-7 py-3 text-sm disabled:opacity-40 cursor-pointer"
        >
          {busy ? 'Converting...' : `Convert & Strip EXIF (${files.length || 0})`}
        </button>
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => {
              items.forEach((it, idx) => {
                window.setTimeout(() => downloadDataUrl(it.dataUrl, it.name), idx * 180);
              });
              onNotice(`Downloading ${items.length} converted images...`);
            }}
            className="px-6 py-3 rounded-full text-sm font-semibold bg-[#059669] text-white hover:bg-[#047857] cursor-pointer"
          >
            Download All ↓
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="space-y-2">
          {items.map((it) => {
            const pct = Math.round(((it.originalBytes - it.newBytes) / Math.max(1, it.originalBytes)) * 100);
            return (
              <div
                key={it.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e2da] bg-white px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img src={it.dataUrl} alt={it.name} className="h-10 w-10 rounded-lg object-cover border border-[#e2e2da] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111111] truncate">{it.name}</div>
                    <div className="text-[11px] font-mono-meta text-[#888880]">
                      {it.width}×{it.height} · {formatSize(it.originalBytes)} → {formatSize(it.newBytes)}{' '}
                      <span className={pct >= 0 ? 'text-[#059669]' : 'text-[#ff3b1f]'}>
                        ({pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`})
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadDataUrl(it.dataUrl, it.name)}
                  className="px-4 py-1.5 rounded-full text-xs font-mono-meta font-semibold uppercase border border-[#e2e2da] hover:border-[#1f4eff] hover:text-[#1f4eff] cursor-pointer"
                >
                  Download ↓
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PhotoStudio: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [mode, setMode] = useState<StudioMode>('passport');
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            Photo Studio &amp; Passport Maker
          </h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Create print-ready Passport/Visa/Loksewa photos with A4 sheet layout, or bulk-convert images &amp; strip EXIF metadata.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#eef2ff] text-[#1f4eff] font-mono-meta text-[11px] font-semibold uppercase">
          300 DPI · Local
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('passport')}
          className={`px-5 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
            mode === 'passport'
              ? 'bg-[#1f4eff] text-white border-[#1f4eff]'
              : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#1f4eff] hover:text-[#1f4eff]'
          }`}
        >
          Passport &amp; A4 Sheet
        </button>
        <button
          type="button"
          onClick={() => setMode('bulk')}
          className={`px-5 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
            mode === 'bulk'
              ? 'bg-[#1f4eff] text-white border-[#1f4eff]'
              : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#1f4eff] hover:text-[#1f4eff]'
          }`}
        >
          Bulk Convert &amp; EXIF Stripper
        </button>
      </div>

      {mode === 'passport' ? <PassportMaker onNotice={onNotice} /> : <BulkConverter onNotice={onNotice} />}
    </div>
  );
};

export default PhotoStudio;
