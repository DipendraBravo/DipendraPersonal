import React, { useCallback, useEffect, useRef, useState } from 'react';

interface GradientPreset {
  id: string;
  label: string;
  stops: [string, string];
  angle: number;
}

const GRADIENTS: GradientPreset[] = [
  { id: 'cobalt', label: 'Cobalt', stops: ['#1f4eff', '#60a5fa'], angle: 135 },
  { id: 'sunset', label: 'Sunset', stops: ['#ff3b1f', '#f59e0b'], angle: 135 },
  { id: 'emerald', label: 'Emerald', stops: ['#059669', '#34d399'], angle: 135 },
  { id: 'midnight', label: 'Midnight', stops: ['#0f172a', '#334155'], angle: 135 },
  { id: 'peach', label: 'Peach', stops: ['#fb7185', '#fdba74'], angle: 135 },
  { id: 'violet', label: 'Violet', stops: ['#6366f1', '#ec4899'], angle: 135 },
  { id: 'paper', label: 'Clean', stops: ['#f6f6f2', '#e2e2da'], angle: 180 },
];

type AspectMode = 'auto' | '16:9' | '4:3' | '1:1';

const ScreenshotBeautifier: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [gradientId, setGradientId] = useState('cobalt');
  const [padding, setPadding] = useState(56);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState(32);
  const [windowFrame, setWindowFrame] = useState(true);
  const [windowTitle, setWindowTitle] = useState('');
  const [aspect, setAspect] = useState<AspectMode>('auto');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const grad = GRADIENTS.find((g) => g.id === gradientId) || GRADIENTS[0];

  const loadImageFile = useCallback((file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setImgObj(img);
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }, []);

  // Support Ctrl+V paste directly from clipboard!
  useEffect(() => {
    const onPaste = (e: Event) => {
      const clipboardEvent = e as ClipboardEvent;
      const items = clipboardEvent.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            loadImageFile(file);
            onNotice('Screenshot pasted from clipboard');
          }
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadImageFile, onNotice]);

  const drawScene = useCallback(
    (canvas: HTMLCanvasElement, scaleMultiplier: number) => {
      const srcW = imgObj ? imgObj.width : 920;
      const srcH = imgObj ? imgObj.height : 520;
      const maxBaseW = 1280;
      const fitScale = srcW > maxBaseW ? maxBaseW / srcW : 1;
      const imgW = Math.round(srcW * fitScale);
      const imgH = Math.round(srcH * fitScale);
      const titleH = windowFrame ? 36 : 0;

      const cardW = imgW;
      const cardH = imgH + titleH;

      let outW = cardW + padding * 2;
      let outH = cardH + padding * 2;

      if (aspect !== 'auto') {
        const [aw, ah] = aspect.split(':').map(Number);
        const targetRatio = aw / ah;
        if (outW / outH > targetRatio) {
          outH = Math.round(outW / targetRatio);
        } else {
          outW = Math.round(outH * targetRatio);
        }
      }

      canvas.width = Math.round(outW * scaleMultiplier);
      canvas.height = Math.round(outH * scaleMultiplier);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(scaleMultiplier, scaleMultiplier);

      const rad = (grad.angle * Math.PI) / 180;
      const x0 = outW / 2 - (Math.cos(rad) * outW) / 2;
      const y0 = outH / 2 - (Math.sin(rad) * outH) / 2;
      const x1 = outW / 2 + (Math.cos(rad) * outW) / 2;
      const y1 = outH / 2 + (Math.sin(rad) * outH) / 2;
      const bg = ctx.createLinearGradient(x0, y0, x1, y1);
      bg.addColorStop(0, grad.stops[0]);
      bg.addColorStop(1, grad.stops[1]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, outW, outH);

      const x = Math.round((outW - cardW) / 2);
      const y = Math.round((outH - cardH) / 2);

      const roundedRect = (rx: number, ry: number, rw: number, rh: number, rr: number) => {
        const r = Math.min(rr, rw / 2, rh / 2);
        ctx.beginPath();
        ctx.moveTo(rx + r, ry);
        ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
        ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
        ctx.arcTo(rx, ry + rh, rx, ry, r);
        ctx.arcTo(rx, ry, rx + rw, ry, r);
        ctx.closePath();
      };

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.34)';
      ctx.shadowBlur = shadow * 1.4;
      ctx.shadowOffsetY = Math.round(shadow * 0.45);
      roundedRect(x, y, cardW, cardH, radius);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();

      ctx.save();
      roundedRect(x, y, cardW, cardH, radius);
      ctx.clip();

      if (windowFrame) {
        ctx.fillStyle = '#f3f4f6';
        ctx.fillRect(x, y, cardW, titleH);
        const dots = ['#ff5f56', '#ffbd2e', '#27c93f'];
        dots.forEach((color, idx) => {
          ctx.beginPath();
          ctx.arc(x + 20 + idx * 18, y + titleH / 2, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });
        if (windowTitle.trim()) {
          ctx.fillStyle = '#5a5a55';
          ctx.font = '600 12px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(windowTitle.trim(), x + cardW / 2, y + titleH / 2);
        }
      }

      if (imgObj) {
        ctx.drawImage(imgObj, x, y + titleH, imgW, imgH);
      } else {
        ctx.fillStyle = '#111111';
        ctx.fillRect(x, y + titleH, imgW, imgH);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '600 22px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Upload or paste (Ctrl + V) any screenshot', x + imgW / 2, y + titleH + imgH / 2 - 16);
        ctx.fillStyle = '#60a5fa';
        ctx.font = '500 14px monospace';
        ctx.fillText('Instant LinkedIn / X / GitHub-ready mockups', x + imgW / 2, y + titleH + imgH / 2 + 20);
      }

      ctx.restore();
      ctx.restore();
    },
    [aspect, grad, imgObj, padding, radius, shadow, windowFrame, windowTitle]
  );

  useEffect(() => {
    if (canvasRef.current) drawScene(canvasRef.current, 1);
  }, [drawScene]);

  const exportPng = (scale: 1 | 2) => {
    const offscreen = document.createElement('canvas');
    drawScene(offscreen, scale);
    const a = document.createElement('a');
    a.href = offscreen.toDataURL('image/png');
    a.download = `screenshot-beautified-${scale}x.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onNotice(`Downloaded screenshot-beautified-${scale}x.png`);
  };

  const copyPng = async () => {
    const offscreen = document.createElement('canvas');
    drawScene(offscreen, 2);
    try {
      const blob: Blob | null = await new Promise((res) => offscreen.toBlob(res, 'image/png'));
      if (!blob || !(window as any).ClipboardItem) {
        onNotice('Copy image not supported in this browser — use Download PNG');
        return;
      }
      await navigator.clipboard.write([new (window as any).ClipboardItem({ 'image/png': blob })]);
      onNotice('Beautified screenshot copied to clipboard');
    } catch {
      onNotice('Could not copy image — use Download PNG instead');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            Screenshot Beautifier
          </h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Turn plain screenshots into polished LinkedIn, X, and README mockups — upload or just press Ctrl+V.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#fff1ee] text-[#ff3b1f] font-mono-meta text-[11px] font-semibold uppercase">
          Paste Ctrl+V · 2× PNG
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4 rounded-2xl border border-[#e2e2da] bg-white p-5">
          <label className="block w-full py-3 px-4 rounded-xl border-2 border-dashed border-[#c8c8be] bg-[#f6f6f2] hover:border-[#ff3b1f] text-center cursor-pointer transition">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => loadImageFile(e.target.files?.[0])}
            />
            <span className="text-xs font-mono-meta font-semibold uppercase text-[#111111]">
              {imgObj ? 'Replace Screenshot' : 'Upload Screenshot'}
            </span>
          </label>

          <div>
            <div className="text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-2">
              Background Gradient
            </div>
            <div className="flex flex-wrap gap-2">
              {GRADIENTS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  title={g.label}
                  onClick={() => setGradientId(g.id)}
                  className={`h-8 w-8 rounded-full border-2 cursor-pointer transition ${
                    gradientId === g.id ? 'border-[#111111] scale-110' : 'border-transparent'
                  }`}
                  style={{
                    background: `linear-gradient(${g.angle}deg, ${g.stops[0]}, ${g.stops[1]})`,
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
              Aspect Ratio
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(['auto', '16:9', '4:3', '1:1'] as AspectMode[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAspect(a)}
                  className={`px-3 py-1 rounded-full text-xs font-mono-meta font-semibold border cursor-pointer ${
                    aspect === a
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#5a5a55] border-[#e2e2da]'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
              Padding: {padding}px
            </label>
            <input type="range" min={16} max={140} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full accent-[#1f4eff]" />
          </div>
          <div>
            <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
              Corners: {radius}px
            </label>
            <input type="range" min={0} max={36} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[#1f4eff]" />
          </div>
          <div>
            <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
              Shadow: {shadow}px
            </label>
            <input type="range" min={0} max={64} value={shadow} onChange={(e) => setShadow(Number(e.target.value))} className="w-full accent-[#1f4eff]" />
          </div>

          <label className="flex items-center gap-2 text-xs font-mono-meta text-[#5a5a55] cursor-pointer">
            <input type="checkbox" checked={windowFrame} onChange={(e) => setWindowFrame(e.target.checked)} />
            Show window dots frame
          </label>
          {windowFrame && (
            <input
              value={windowTitle}
              onChange={(e) => setWindowTitle(e.target.value)}
              placeholder="Optional window title..."
              className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3 py-2 text-xs font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none"
            />
          )}

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={() => exportPng(2)}
              className="btn-cobalt w-full py-2.5 text-xs font-mono-meta uppercase cursor-pointer"
            >
              Download PNG (2× HD) ↓
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exportPng(1)}
                className="btn-ghost-studio py-2 text-xs font-mono-meta uppercase cursor-pointer"
              >
                1× PNG
              </button>
              <button
                type="button"
                onClick={copyPng}
                className="btn-ghost-studio py-2 text-xs font-mono-meta uppercase cursor-pointer"
              >
                Copy Image
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-4 flex items-center justify-center overflow-auto min-h-[360px]">
          <canvas ref={canvasRef} className="max-w-full h-auto rounded-xl shadow-sm" />
        </div>
      </div>
    </div>
  );
};

export default ScreenshotBeautifier;
