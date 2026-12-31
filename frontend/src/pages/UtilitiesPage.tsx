import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { convertPdfToWord, ConversionResult } from '../utils/pdfToWord';
import { AiChat } from '../components/Chat/AiChat';
import PdfToolkit from '../components/Tools/PdfToolkit';
import QrCodeTool from '../components/Tools/QrCodeTool';
import NepaliDateTool from '../components/Tools/NepaliDateTool';
import DevToolbox from '../components/Tools/DevToolbox';
import PhotoStudio from '../components/Tools/PhotoStudio';
import ScreenshotBeautifier from '../components/Tools/ScreenshotBeautifier';
import NepalHub from '../components/Tools/NepalHub';
import { useSeo } from '../hooks/useSeo';
import { useJsonLd } from '../hooks/useJsonLd';
import { isToolId, TOOL_ORDER, TOOLS, ToolId } from '../data/tools';

type OutputFormat = 'image/jpeg' | 'image/webp' | 'image/png';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const UtilitiesPage: React.FC = () => {
  const { toolId } = useParams<{ toolId?: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const legacyTool = searchParams.get('tool') || undefined;

  const activeTab: ToolId = isToolId(toolId)
    ? toolId
    : isToolId(legacyTool)
      ? legacyTool
      : 'pdf-to-word';

  const [notice, setNotice] = useState<string | null>(null);

  // Canonical per-tool URLs: /utilities/:toolId (redirect legacy ?tool= links)
  useEffect(() => {
    if (!toolId && isToolId(legacyTool)) {
      navigate(`/utilities/${legacyTool}`, { replace: true });
    } else if (toolId && !isToolId(toolId)) {
      navigate('/utilities/pdf-to-word', { replace: true });
    }
  }, [toolId, legacyTool, navigate]);

  const tool = TOOLS[activeTab];

  useSeo({
    title: tool.title,
    description: tool.description,
    path: `/utilities/${activeTab}`,
    keywords: tool.keywords,
  });

  useJsonLd('tool-page', {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: tool.label,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any modern browser',
        url: `https://dipendratamang.com.np/utilities/${activeTab}`,
        description: tool.description,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@type': 'Person', name: 'Dipendra Tamang', alternateName: 'Dipen' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://dipendratamang.com.np/' },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Free Utilities',
            item: 'https://dipendratamang.com.np/utilities/pdf-to-word',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: tool.label,
            item: `https://dipendratamang.com.np/utilities/${activeTab}`,
          },
        ],
      },
    ],
  });

  const selectTab = (tab: ToolId) => {
    navigate(`/utilities/${tab}`);
    setNotice(null);
  };

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2000);
  };

  // ---------------- PDF to Word State ----------------
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [conversion, setConversion] = useState<ConversionResult | null>(null);

  const handlePdfChosen = (file?: File | null) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Please choose a valid .pdf file.');
      return;
    }
    setSelectedPdf(file);
    setPdfError(null);
    setConversion(null);
    setProgress(0);
    setProgressLabel('');
  };

  const handleConvertPdf = async () => {
    if (!selectedPdf) return;
    setConverting(true);
    setPdfError(null);
    setConversion(null);
    try {
      const result = await convertPdfToWord(selectedPdf, (pct, status) => {
        setProgress(pct);
        setProgressLabel(status);
      });
      setConversion(result);
    } catch (err: any) {
      setPdfError(
        err?.message ||
          'Could not convert this PDF. Please make sure it is not password-protected or corrupted.'
      );
    } finally {
      setConverting(false);
    }
  };

  const handleDownloadDocx = () => {
    if (!conversion) return;
    const url = URL.createObjectURL(conversion.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = conversion.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashNotice(`Downloaded ${conversion.fileName}`);
  };

  // ---------------- Image Compressor State ----------------
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const [origFile, setOrigFile] = useState<File | null>(null);
  const [origPreview, setOrigPreview] = useState<string | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [isDraggingImg, setIsDraggingImg] = useState(false);

  const [quality, setQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/jpeg');
  const [maxWidth, setMaxWidth] = useState<number>(0); // 0 = keep original width
  const [sizeMode, setSizeMode] = useState<'quality' | 'target'>('quality');
  const [targetKb, setTargetKb] = useState<string>('200');

  const [compBlob, setCompBlob] = useState<Blob | null>(null);
  const [compPreview, setCompPreview] = useState<string | null>(null);
  const [compDims, setCompDims] = useState<{ w: number; h: number } | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [imgError, setImgError] = useState<string | null>(null);
  const [actualQuality, setActualQuality] = useState<number | null>(null);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (origPreview) URL.revokeObjectURL(origPreview);
    };
  }, [origPreview]);

  useEffect(() => {
    return () => {
      if (compPreview) URL.revokeObjectURL(compPreview);
    };
  }, [compPreview]);

  const handleImageChosen = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImgError('Please choose a valid image file (JPG, PNG, WebP, etc.).');
      return;
    }
    setImgError(null);
    setOrigFile(file);
    const url = URL.createObjectURL(file);
    setOrigPreview(url);
    setCompBlob(null);
    setCompPreview(null);

    const img = new Image();
    img.onload = () => {
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = url;
  };

  // Auto-compress whenever settings or image change
  useEffect(() => {
    if (!origFile || !origPreview) return;
    let cancelled = false;
    setCompressing(true);
    setImgError(null);

    const img = new Image();
    img.onload = async () => {
      if (cancelled) return;
      let targetW = img.naturalWidth;
      let targetH = img.naturalHeight;

      if (maxWidth > 0 && targetW > maxWidth) {
        const ratio = maxWidth / targetW;
        targetW = Math.round(maxWidth);
        targetH = Math.round(targetH * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setImgError('Canvas is not supported in this browser.');
        setCompressing(false);
        return;
      }

      // Fill white background for JPEG so transparent PNGs don't turn black
      if (outputFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const canvasToBlob = (q?: number): Promise<Blob | null> =>
        new Promise((resolve) => {
          canvas.toBlob((b) => resolve(b), outputFormat, q);
        });

      try {
        let blob: Blob | null = null;
        let usedQuality: number | null = null;

        if (outputFormat === 'image/png') {
          // PNG is lossless in browsers; quality slider doesn't apply.
          blob = await canvasToBlob();
          usedQuality = null;
        } else if (sizeMode === 'quality') {
          usedQuality = quality;
          blob = await canvasToBlob(quality / 100);
        } else {
          // Target size mode: binary-search quality to get close to requested KB.
          const desiredKb = Math.max(10, Math.min(20000, Number(targetKb) || 200));
          const targetBytes = desiredKb * 1024;

          let low = 0.05;
          let high = 0.98;
          let bestBlob: Blob | null = null;
          let bestQuality = low;
          let smallestBlob: Blob | null = null;
          let smallestQuality = low;

          for (let i = 0; i < 10; i++) {
            if (cancelled) return;
            const mid = (low + high) / 2;
            const b = await canvasToBlob(mid);
            if (!b) continue;

            if (!smallestBlob || b.size < smallestBlob.size) {
              smallestBlob = b;
              smallestQuality = mid;
            }

            if (b.size <= targetBytes) {
              bestBlob = b;
              bestQuality = mid;
              low = mid; // try to improve quality while staying under target
            } else {
              high = mid; // too big, reduce quality
            }
          }

          // If nothing fit under target, use the smallest result.
          if (bestBlob) {
            blob = bestBlob;
            usedQuality = Math.round(bestQuality * 100);
          } else {
            blob = smallestBlob;
            usedQuality = Math.round(smallestQuality * 100);
          }
        }

        if (cancelled) return;
        if (!blob) {
          setImgError('Could not compress this image.');
          setCompressing(false);
          return;
        }

        const finalBlob = blob;
        setCompBlob(finalBlob);
        setCompDims({ w: targetW, h: targetH });
        setActualQuality(usedQuality);
        setCompPreview((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(finalBlob);
        });
        setCompressing(false);
      } catch (err) {
        if (cancelled) return;
        setImgError('Failed to compress this image. Try another format or settings.');
        setCompressing(false);
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setImgError('Failed to load this image.');
        setCompressing(false);
      }
    };
    img.src = origPreview;

    return () => {
      cancelled = true;
    };
  }, [origFile, origPreview, quality, outputFormat, maxWidth, sizeMode, targetKb]);

  const handleDownloadImage = () => {
    if (!compBlob || !origFile) return;
    const ext =
      outputFormat === 'image/webp' ? 'webp' : outputFormat === 'image/png' ? 'png' : 'jpg';
    const base = origFile.name.replace(/\.[^.]+$/, '') || 'compressed-image';
    const fileName = `${base}-compressed.${ext}`;
    const url = URL.createObjectURL(compBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashNotice(`Downloaded ${fileName}`);
  };

  const savedPercent =
    origFile && compBlob
      ? Math.round(((origFile.size - compBlob.size) / origFile.size) * 100)
      : 0;

  return (
    <div className="page-enter max-w-5xl mx-auto py-6 sm:py-10 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#fff1ee] text-[#ff3b1f] text-xs font-mono-meta font-semibold uppercase tracking-[0.08em]">
          100% Free · No Signup · Runs Locally in Browser
        </span>
        <h1 className="font-display font-bold text-4xl sm:text-6xl tracking-[-0.03em] text-[#111111]">
          Free Utilities<span className="text-[#1f4eff]">.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#5a5a55] max-w-2xl">
          Every file is processed directly inside your browser — zero uploads to any server, complete privacy, free for everyone. PDF tools, image compression, passport photo studio, screenshot beautifier, QR codes, Nepali date converter, Nepal land/EMI/tax hub, a 12-in-1 developer toolbox, plus a free AI Copilot.
        </p>
      </div>

      {/* Pill Tabs (one canonical URL per tool) */}
      <div className="flex flex-wrap gap-2">
        {TOOL_ORDER.map((id) => {
          const isActive = activeTab === id;
          const meta = TOOLS[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              style={isActive ? { backgroundColor: meta.accent, borderColor: meta.accent } : undefined}
              className={`px-5 py-2.5 rounded-full text-xs font-mono-meta font-semibold uppercase tracking-[0.06em] border transition-all cursor-pointer ${
                isActive
                  ? 'text-white'
                  : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
              }`}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-[#111111] text-white text-xs font-mono-meta font-semibold shadow-xl page-enter">
          ✓ {notice}
        </div>
      )}

      {/* Active Tool Card */}
      <div className="bento-card p-6 sm:p-9 space-y-6">
        {/* ---------------- AI COPILOT CHAT ---------------- */}
        {activeTab === 'ai-chat' && <AiChat />}

        {/* ---------------- PDF TOOLKIT ---------------- */}
        {activeTab === 'pdf-toolkit' && <PdfToolkit onNotice={flashNotice} />}

        {/* ---------------- QR CODE GENERATOR ---------------- */}
        {activeTab === 'qr-code' && <QrCodeTool onNotice={flashNotice} />}

        {/* ---------------- NEPALI DATE CONVERTER ---------------- */}
        {activeTab === 'nepali-date' && <NepaliDateTool onNotice={flashNotice} />}

        {/* ---------------- DEV TOOLBOX ---------------- */}
        {activeTab === 'dev-toolbox' && <DevToolbox onNotice={flashNotice} />}

        {/* ---------------- PHOTO STUDIO ---------------- */}
        {activeTab === 'photo-studio' && <PhotoStudio onNotice={flashNotice} />}

        {/* ---------------- SCREENSHOT BEAUTIFIER ---------------- */}
        {activeTab === 'screenshot-beautifier' && (
          <ScreenshotBeautifier onNotice={flashNotice} />
        )}

        {/* ---------------- NEPAL HUB ---------------- */}
        {activeTab === 'nepal-hub' && <NepalHub onNotice={flashNotice} />}

        {/* ---------------- PDF TO WORD ---------------- */}
        {activeTab === 'pdf-to-word' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                  PDF to Word Converter
                </h2>
                <p className="text-sm text-[#5a5a55] mt-1">
                  Convert PDF documents into downloadable Microsoft Word (<code>.docx</code>) files.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#eef2ff] text-[#1f4eff] font-mono-meta text-[11px] font-semibold uppercase">
                Editable .docx
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingPdf(true);
              }}
              onDragLeave={() => setIsDraggingPdf(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingPdf(false);
                handlePdfChosen(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed p-10 sm:p-14 text-center cursor-pointer transition-all ${
                isDraggingPdf
                  ? 'border-[#1f4eff] bg-[#eef2ff]'
                  : 'border-[#c8c8be] bg-[#f6f6f2] hover:border-[#111111]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handlePdfChosen(e.target.files?.[0])}
              />
              {selectedPdf ? (
                <div className="space-y-1.5">
                  <div className="font-mono-meta text-xs font-semibold uppercase text-[#1f4eff]">
                    PDF Ready
                  </div>
                  <div className="font-display text-xl font-bold text-[#111111] break-all">
                    {selectedPdf.name}
                  </div>
                  <div className="text-xs font-mono-meta text-[#5a5a55]">
                    {formatBytes(selectedPdf.size)} · Click to change file
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="font-display text-2xl font-bold text-[#111111]">
                    Drop your PDF here, or click to browse
                  </div>
                  <div className="text-xs font-mono-meta text-[#888880]">
                    Private browser conversion — zero files uploaded
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!selectedPdf || converting}
                onClick={handleConvertPdf}
                className="btn-cobalt px-7 py-3 text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {converting ? 'Converting...' : 'Convert to Word (.docx)'}
              </button>
              {selectedPdf && !converting && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPdf(null);
                    setConversion(null);
                    setPdfError(null);
                    setProgress(0);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="btn-ghost-studio px-5 py-3 text-sm cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {converting && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono-meta text-[#5a5a55]">
                  <span>{progressLabel || 'Working...'}</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#e2e2da] overflow-hidden">
                  <div
                    className="h-full bg-[#1f4eff] transition-[width] duration-200 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {pdfError && (
              <div className="rounded-xl border border-[#ff3b1f]/40 bg-[#fff1ee] px-4 py-3 text-sm text-[#c8230b]">
                {pdfError}
              </div>
            )}

            {conversion && (
              <div className="rounded-2xl border-2 border-[#059669]/40 bg-[#ecfdf5] p-6 space-y-4 page-enter">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono-meta font-semibold uppercase text-[#059669]">
                    Ready to Download
                    </div>
                    <div className="font-display text-lg font-bold text-[#111111] break-all mt-0.5">
                      {conversion.fileName}
                    </div>
                    <div className="text-xs font-mono-meta text-[#5a5a55]">
                      {conversion.pageCount} page{conversion.pageCount === 1 ? '' : 's'} · {conversion.wordCount} words · {formatBytes(conversion.blob.size)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadDocx}
                    className="btn-ink px-6 py-3 text-sm cursor-pointer"
                  >
                    Download Word (.docx) ↓
                  </button>
                </div>

                <pre className="max-h-64 overflow-auto rounded-xl bg-white border border-[#d1fae5] p-4 text-xs text-[#333330] font-mono-meta whitespace-pre-wrap">
                  {conversion.previewText}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* ---------------- IMAGE COMPRESSOR ---------------- */}
        {activeTab === 'image-compressor' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                  Image Compressor
                </h2>
                <p className="text-sm text-[#5a5a55] mt-1">
                  Reduce image size (JPG, PNG, WebP) with live quality slider &amp; optional resize. Instant, private, free.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#fff1ee] text-[#ff3b1f] font-mono-meta text-[11px] font-semibold uppercase">
                Live Preview
              </span>
            </div>

            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingImg(true);
              }}
              onDragLeave={() => setIsDraggingImg(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingImg(false);
                handleImageChosen(e.dataTransfer.files?.[0]);
              }}
              onClick={() => imgInputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center cursor-pointer transition-all ${
                isDraggingImg
                  ? 'border-[#1f4eff] bg-[#eef2ff]'
                  : 'border-[#c8c8be] bg-[#f6f6f2] hover:border-[#111111]'
              }`}
            >
              <input
                ref={imgInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageChosen(e.target.files?.[0])}
              />
              {origFile ? (
                <div className="space-y-1">
                  <div className="font-mono-meta text-xs font-semibold uppercase text-[#1f4eff]">
                    Image Loaded
                  </div>
                  <div className="font-display text-lg font-bold text-[#111111] break-all">
                    {origFile.name}
                  </div>
                  <div className="text-xs font-mono-meta text-[#5a5a55]">
                    {formatBytes(origFile.size)}
                    {origDims ? ` · ${origDims.w}×${origDims.h}px` : ''} · Click to change image
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="font-display text-2xl font-bold text-[#111111]">
                    Drop an image here, or click to browse
                  </div>
                  <div className="text-xs font-mono-meta text-[#888880]">
                    Supports JPG, PNG, WebP · Zero server uploads
                  </div>
                </div>
              )}
            </div>

            {imgError && (
              <div className="rounded-xl border border-[#ff3b1f]/40 bg-[#fff1ee] px-4 py-3 text-sm text-[#c8230b]">
                {imgError}
              </div>
            )}

            {/* Controls */}
            {origFile && (
              <div className="space-y-6 page-enter">
                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#f6f6f2] border border-[#e2e2da]">
                  {/* Mode + Quality/Target */}
                  <div className="space-y-3">
                    <div className="text-xs font-mono-meta text-[#5a5a55] uppercase font-semibold">
                      Compression Mode
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSizeMode('quality')}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-mono-meta font-semibold uppercase border transition cursor-pointer ${
                          sizeMode === 'quality'
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#5a5a55] border-[#d6d6ce] hover:border-[#111111]'
                        }`}
                      >
                        Quality
                      </button>
                      <button
                        type="button"
                        onClick={() => setSizeMode('target')}
                        disabled={outputFormat === 'image/png'}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-mono-meta font-semibold uppercase border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          sizeMode === 'target'
                            ? 'bg-[#1f4eff] text-white border-[#1f4eff]'
                            : 'bg-white text-[#5a5a55] border-[#d6d6ce] hover:border-[#1f4eff] hover:text-[#1f4eff]'
                        }`}
                      >
                        Target Size
                      </button>
                    </div>

                    {sizeMode === 'quality' ? (
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-mono-meta">
                          <span className="text-[#5a5a55] uppercase font-semibold">Quality</span>
                          <span className="font-bold text-[#1f4eff]">
                            {outputFormat === 'image/png' ? 'Lossless' : `${quality}%`}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={quality}
                          disabled={outputFormat === 'image/png'}
                          onChange={(e) => setQuality(Number(e.target.value))}
                          className="w-full accent-[#1f4eff] disabled:opacity-40"
                        />
                        <div className="flex justify-between text-[10px] font-mono-meta text-[#888880]">
                          <span>Smaller file</span>
                          <span>Better quality</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-[11px] font-mono-meta text-[#5a5a55] uppercase font-semibold">
                          Target File Size (KB)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={20}
                            max={20000}
                            step={10}
                            value={targetKb}
                            onChange={(e) => setTargetKb(e.target.value)}
                            className="w-full rounded-xl bg-white border border-[#c8c8be] px-3 py-2 text-sm font-semibold text-[#111111] focus:border-[#1f4eff] focus:outline-none"
                            placeholder="e.g. 200"
                          />
                          <span className="text-xs font-mono-meta text-[#5a5a55]">KB</span>
                        </div>
                        <p className="text-[10px] font-mono-meta text-[#777770]">
                          Automatically adjusts quality to get as close as possible to your target.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Format Selector */}
                  <div className="space-y-2">
                    <div className="text-xs font-mono-meta text-[#5a5a55] uppercase font-semibold">
                      Output Format
                    </div>
                    <select
                      value={outputFormat}
                      onChange={(e) => {
                        const next = e.target.value as OutputFormat;
                        setOutputFormat(next);
                        if (next === 'image/png') setSizeMode('quality');
                      }}
                      className="w-full rounded-xl bg-white border border-[#c8c8be] px-3 py-2 text-sm font-semibold text-[#111111] focus:border-[#1f4eff] focus:outline-none"
                    >
                      <option value="image/jpeg">JPEG (.jpg) - Best for photos</option>
                      <option value="image/webp">WebP (.webp) - Small & modern</option>
                      <option value="image/png">PNG (.png) - Lossless (bigger)</option>
                    </select>
                    <p className="text-[10px] font-mono-meta text-[#777770]">
                      Tip: use JPEG or WebP for photos to get the smallest file size.
                    </p>
                  </div>

                  {/* Max Width Resize */}
                  <div className="space-y-2">
                    <div className="text-xs font-mono-meta text-[#5a5a55] uppercase font-semibold">
                      Max Width (Resize)
                    </div>
                    <select
                      value={maxWidth}
                      onChange={(e) => setMaxWidth(Number(e.target.value))}
                      className="w-full rounded-xl bg-white border border-[#c8c8be] px-3 py-2 text-sm font-semibold text-[#111111] focus:border-[#1f4eff] focus:outline-none"
                    >
                      <option value={0}>Keep original size</option>
                      <option value={2560}>2560 px (2K)</option>
                      <option value={1920}>1920 px (Full HD)</option>
                      <option value={1280}>1280 px (HD / Web)</option>
                      <option value={800}>800 px (Email / Doc)</option>
                      <option value={500}>500 px (Small / Form)</option>
                    </select>
                    <p className="text-[10px] font-mono-meta text-[#777770]">
                      Resizing reduces file size significantly while keeping sharp quality.
                    </p>
                  </div>

                  {/* Quick Presets */}
                  <div className="space-y-2">
                    <div className="text-xs font-mono-meta text-[#5a5a55] uppercase font-semibold">
                      Quick Presets
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => { setSizeMode('target'); setOutputFormat('image/jpeg'); setTargetKb('100'); setMaxWidth(1280); }} className="px-3 py-2 rounded-xl bg-white border border-[#d6d6ce] text-[11px] font-mono-meta font-semibold hover:border-[#1f4eff] hover:text-[#1f4eff] transition cursor-pointer">~100 KB</button>
                      <button type="button" onClick={() => { setSizeMode('target'); setOutputFormat('image/jpeg'); setTargetKb('200'); setMaxWidth(1920); }} className="px-3 py-2 rounded-xl bg-white border border-[#d6d6ce] text-[11px] font-mono-meta font-semibold hover:border-[#1f4eff] hover:text-[#1f4eff] transition cursor-pointer">~200 KB</button>
                      <button type="button" onClick={() => { setSizeMode('quality'); setOutputFormat('image/webp'); setQuality(85); setMaxWidth(0); }} className="px-3 py-2 rounded-xl bg-white border border-[#d6d6ce] text-[11px] font-mono-meta font-semibold hover:border-[#1f4eff] hover:text-[#1f4eff] transition cursor-pointer">High Quality</button>
                      <button type="button" onClick={() => { setSizeMode('quality'); setOutputFormat('image/jpeg'); setQuality(60); setMaxWidth(1280); }} className="px-3 py-2 rounded-xl bg-white border border-[#d6d6ce] text-[11px] font-mono-meta font-semibold hover:border-[#1f4eff] hover:text-[#1f4eff] transition cursor-pointer">Small Web</button>
                    </div>
                    <p className="text-[10px] font-mono-meta text-[#777770]">
                      Pick a preset, then fine-tune the controls manually anytime.
                    </p>
                  </div>
                </div>

                {/* Size Comparison & Download */}
                {compBlob && (
                  <div className="rounded-2xl border-2 border-[#059669]/40 bg-[#ecfdf5] p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-6">
                      <div>
                        <div className="text-[10px] font-mono-meta uppercase text-[#5a5a55]">
                          Original
                        </div>
                        <div className="font-display text-xl font-bold text-[#111111]">
                          {formatBytes(origFile.size)}
                        </div>
                        <div className="text-[10px] font-mono-meta text-[#888880]">
                          {Math.round(origFile.size / 1024)} KB
                        </div>
                      </div>
                      <span className="text-[#059669] font-bold text-xl">→</span>
                      <div>
                        <div className="text-[10px] font-mono-meta uppercase text-[#5a5a55]">
                          Compressed
                        </div>
                        <div className="font-display text-xl font-bold text-[#059669]">
                          {compressing ? '...' : formatBytes(compBlob.size)}
                        </div>
                        <div className="text-[10px] font-mono-meta text-[#888880]">
                          {compressing ? 'Working...' : `${Math.round(compBlob.size / 1024)} KB`}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span
                          className={`px-3 py-1 rounded-full font-mono-meta text-xs font-bold text-center ${
                            savedPercent > 0
                              ? 'bg-[#059669] text-white'
                              : 'bg-[#fff1ee] text-[#ff3b1f]'
                          }`}
                        >
                          {savedPercent > 0
                            ? `-${savedPercent}% smaller`
                            : `${Math.abs(savedPercent)}% larger`}
                        </span>
                        {actualQuality !== null && outputFormat !== 'image/png' && (
                          <span className="text-[10px] font-mono-meta text-[#5a5a55] text-center">
                            Applied quality: {actualQuality}%
                          </span>
                        )}
                      </div>
                      {sizeMode === 'target' && (
                        <div className="text-[10px] font-mono-meta text-[#777770]">
                          Target: {targetKb || '—'} KB
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadImage}
                        disabled={compressing}
                        className="btn-cobalt px-6 py-3 text-sm cursor-pointer disabled:opacity-50"
                      >
                        Download Image
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOrigFile(null);
                          setOrigPreview(null);
                          setCompBlob(null);
                          setCompPreview(null);
                          setOrigDims(null);
                          setCompDims(null);
                          if (imgInputRef.current) imgInputRef.current.value = '';
                        }}
                        className="btn-ghost-studio px-4 py-3 text-sm cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                {/* Side-by-side Preview */}
                {origPreview && compPreview && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-3 space-y-2">
                      <div className="flex justify-between text-xs font-mono-meta text-[#5a5a55] px-1">
                        <span>Original</span>
                        <span>
                          {origDims ? `${origDims.w}×${origDims.h}px` : ''}
                        </span>
                      </div>
                      <img
                        src={origPreview}
                        alt="Original"
                        className="w-full max-h-72 object-contain rounded-xl bg-white"
                      />
                    </div>
                    <div className="rounded-2xl border border-[#1f4eff]/40 bg-[#eef2ff] p-3 space-y-2">
                      <div className="flex justify-between text-xs font-mono-meta text-[#1f4eff] font-semibold px-1">
                        <span>Compressed</span>
                        <span>
                          {compDims ? `${compDims.w}×${compDims.h}px` : ''}
                        </span>
                      </div>
                      <img
                        src={compPreview}
                        alt="Compressed"
                        className="w-full max-h-72 object-contain rounded-xl bg-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* FAQ + JSON-LD backed Q&A for this tool */}
      <section className="space-y-3" aria-label={`${tool.label} frequently asked questions`}>
        <h2 className="font-display text-2xl font-bold text-[#111111]">
          {tool.label} — FAQ
        </h2>
        <div className="space-y-2">
          {tool.faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-[#e2e2da] bg-white px-5 py-4 open:border-[#1f4eff]/40"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 font-display font-semibold text-sm sm:text-base text-[#111111]">
                <span>{faq.q}</span>
                <span className="text-[#1f4eff] text-lg leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="text-sm text-[#5a5a55] leading-relaxed mt-3">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Other tools */}
      <section className="no-print space-y-3">
        <h2 className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#888880]">
          More free tools
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TOOL_ORDER.filter((id) => id !== activeTab).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => selectTab(id)}
              className="text-left rounded-2xl border border-[#e2e2da] bg-white p-4 hover:border-[#1f4eff] transition cursor-pointer group"
            >
              <div className="font-display font-bold text-[#111111] group-hover:text-[#1f4eff] transition-colors">
                {TOOLS[id].label} →
              </div>
              <div className="text-xs text-[#5a5a55] mt-1 leading-relaxed">{TOOLS[id].blurb}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default UtilitiesPage;



