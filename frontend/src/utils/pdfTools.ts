/** Client-side PDF utilities backed by lazily-loaded pdf-lib and pdfjs-dist. */

export interface PdfToolResult {
  blob: Blob;
  fileName: string;
  info: string;
}

export interface PdfPageThumb {
  index: number;
  dataUrl: string;
  width: number;
  height: number;
}

export function parsePageRanges(input: string, totalPages: number): number[] {
  const cleaned = input.trim();
  if (!cleaned) {
    throw new Error('Please enter a page range, for example 1-3 or 2,4-6.');
  }
  const pages = new Set<number>();
  for (const rawPart of cleaned.split(',')) {
    const part = rawPart.trim();
    if (!part) continue;
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) {
      throw new Error(`Invalid page range "${part}". Use numbers like 1-3 or 2,4-6.`);
    }
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
      throw new Error(`Page range "${part}" is outside this PDF (1-${totalPages} pages).`);
    }
    const [from, to] = start <= end ? [start, end] : [end, start];
    for (let p = from; p <= to; p += 1) pages.add(p - 1);
  }
  if (!pages.size) {
    throw new Error('Please enter at least one valid page.');
  }
  return Array.from(pages).sort((a, b) => a - b);
}

async function loadPdfJs() {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  return pdfjsLib;
}

export async function mergePdfs(files: File[]): Promise<PdfToolResult> {
  if (files.length < 2) {
    throw new Error('Choose at least two PDF files to merge.');
  }
  const { PDFDocument } = await import('pdf-lib');
  const merged = await PDFDocument.create();
  let pageCount = 0;

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const copied = await merged.copyPages(doc, doc.getPageIndices());
    copied.forEach((page) => merged.addPage(page));
    pageCount += copied.length;
  }

  const bytes = await merged.save();
  return {
    blob: new Blob([bytes], { type: 'application/pdf' }),
    fileName: 'merged-document.pdf',
    info: `${pageCount} pages merged from ${files.length} PDF files`,
  };
}

export async function splitPdf(file: File, rangeInput: string): Promise<PdfToolResult> {
  const { PDFDocument } = await import('pdf-lib');
  const bytes = await file.arrayBuffer();
  const source = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = source.getPageCount();
  const selected = parsePageRanges(rangeInput, total);

  const result = await PDFDocument.create();
  const copied = await result.copyPages(source, selected);
  copied.forEach((page) => result.addPage(page));

  const out = await result.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return {
    blob: new Blob([out], { type: 'application/pdf' }),
    fileName: `${baseName}-pages.pdf`,
    info: `${selected.length} of ${total} pages extracted`,
  };
}

async function normalizeImageBytes(file: File): Promise<{ bytes: Uint8Array; kind: 'jpg' | 'png' }> {
  const lower = file.name.toLowerCase();
  const isPng = file.type === 'image/png' || lower.endsWith('.png');
  const isJpg =
    file.type === 'image/jpeg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg');

  if (isPng) return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'png' };
  if (isJpg) return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'jpg' };

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not process image in this browser.');
  ctx.drawImage(bitmap, 0, 0);
  const blob: Blob = await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image encoding failed.'))), 'image/png')
  );
  return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: 'png' };
}

export async function imagesToPdf(files: File[]): Promise<PdfToolResult> {
  if (!files.length) {
    throw new Error('Choose at least one image (JPG, PNG or WebP).');
  }
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  const pageWidth = 595.28; // A4 portrait in points
  const pageHeight = 841.89;
  const margin = 24;

  for (const file of files) {
    const { bytes, kind } = await normalizeImageBytes(file);
    const image = kind === 'png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    const page = pdf.addPage([pageWidth, pageHeight]);
    const maxW = pageWidth - margin * 2;
    const maxH = pageHeight - margin * 2;
    const scale = Math.min(maxW / image.width, maxH / image.height, 1);
    const w = image.width * scale;
    const h = image.height * scale;
    page.drawImage(image, {
      x: (pageWidth - w) / 2,
      y: (pageHeight - h) / 2,
      width: w,
      height: h,
    });
  }

  const out = await pdf.save();
  return {
    blob: new Blob([out], { type: 'application/pdf' }),
    fileName: 'images-to-pdf.pdf',
    info: `${files.length} image${files.length === 1 ? '' : 's'} converted to ${files.length} PDF page${
      files.length === 1 ? '' : 's'
    }`,
  };
}

export async function renderPdfThumbnails(
  file: File,
  maxWidth = 220,
  onProgress?: (done: number, total: number) => void
): Promise<PdfPageThumb[]> {
  const pdfjsLib = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjsLib.getDocument({ data }).promise;
  const total = doc.numPages;
  const thumbs: PdfPageThumb[] = [];

  for (let i = 1; i <= total; i += 1) {
    const page = await doc.getPage(i);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = Math.min(1.5, maxWidth / baseViewport.width);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize canvas for PDF preview.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    thumbs.push({
      index: i - 1,
      dataUrl: canvas.toDataURL('image/jpeg', 0.78),
      width: canvas.width,
      height: canvas.height,
    });
    if (onProgress) onProgress(i, total);
  }
  return thumbs;
}

export async function organizePdf(
  file: File,
  plan: Array<{ index: number; rotation: number }>
): Promise<PdfToolResult> {
  if (!plan.length) {
    throw new Error('Keep at least one page before exporting.');
  }
  const { PDFDocument, degrees } = await import('pdf-lib');
  const bytes = await file.arrayBuffer();
  const source = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const result = await PDFDocument.create();

  const copied = await result.copyPages(
    source,
    plan.map((p) => p.index)
  );
  copied.forEach((page, i) => {
    const addRot = ((plan[i].rotation % 360) + 360) % 360;
    if (addRot !== 0) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + addRot) % 360));
    }
    result.addPage(page);
  });

  const out = await result.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  return {
    blob: new Blob([out], { type: 'application/pdf' }),
    fileName: `${baseName}-organized.pdf`,
    info: `${plan.length} page${plan.length === 1 ? '' : 's'} exported`,
  };
}

export interface PdfImageOutput {
  pageNumber: number;
  dataUrl: string;
  fileName: string;
  width: number;
  height: number;
  sizeBytes: number;
}

function dataUrlToByteSize(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.floor((base64.length * 3) / 4);
}

export async function pdfToImages(
  file: File,
  opts: { format: 'image/png' | 'image/jpeg'; scale: number; quality: number; range?: string },
  onProgress?: (done: number, total: number) => void
): Promise<PdfImageOutput[]> {
  const pdfjsLib = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjsLib.getDocument({ data }).promise;
  const indices = opts.range?.trim()
    ? parsePageRanges(opts.range, doc.numPages)
    : Array.from({ length: doc.numPages }, (_, i) => i);

  const baseName = file.name.replace(/\.pdf$/i, '') || 'page';
  const ext = opts.format === 'image/png' ? 'png' : 'jpg';
  const results: PdfImageOutput[] = [];

  for (let i = 0; i < indices.length; i += 1) {
    const pageNum = indices[i] + 1;
    const page = await doc.getPage(pageNum);
    const viewport = page.getViewport({ scale: opts.scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize canvas.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl =
      opts.format === 'image/png'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', opts.quality);

    results.push({
      pageNumber: pageNum,
      dataUrl,
      fileName: `${baseName}-page-${pageNum}.${ext}`,
      width: canvas.width,
      height: canvas.height,
      sizeBytes: dataUrlToByteSize(dataUrl),
    });
    if (onProgress) onProgress(i + 1, indices.length);
  }
  return results;
}

function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  return {
    r: parseInt(full.slice(0, 2), 16) / 255,
    g: parseInt(full.slice(2, 4), 16) / 255,
    b: parseInt(full.slice(4, 6), 16) / 255,
  };
}

export interface WatermarkOptions {
  watermarkText: string;
  watermarkOpacity: number;
  watermarkSize: number;
  watermarkColor: string;
  watermarkAngle: number;
  addPageNumbers: boolean;
  pageNumberStyle: 'number' | 'page-of';
  pageNumberPosition: 'bottom-center' | 'bottom-right' | 'top-right';
  pageNumberSize: number;
}

export async function stampPdf(file: File, opts: WatermarkOptions): Promise<PdfToolResult> {
  const text = opts.watermarkText.trim();
  if (!text && !opts.addPageNumbers) {
    throw new Error('Enter watermark text or enable page numbers.');
  }
  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const numFont = await doc.embedFont(StandardFonts.Helvetica);

  const pages = doc.getPages();
  const total = pages.length;
  const c = hexToRgb01(opts.watermarkColor || '#1f4eff');

  pages.forEach((page, i) => {
    const { width, height } = page.getSize();

    if (text) {
      const textWidth = font.widthOfTextAtSize(text, opts.watermarkSize);
      const rad = (opts.watermarkAngle * Math.PI) / 180;
      const x = width / 2 - (textWidth / 2) * Math.cos(rad);
      const y = height / 2 - (textWidth / 2) * Math.sin(rad);
      page.drawText(text, {
        x,
        y,
        size: opts.watermarkSize,
        font,
        color: rgb(c.r, c.g, c.b),
        opacity: Math.max(0.05, Math.min(0.9, opts.watermarkOpacity)),
        rotate: degrees(opts.watermarkAngle),
      });
    }

    if (opts.addPageNumbers) {
      const label =
        opts.pageNumberStyle === 'page-of' ? `Page ${i + 1} of ${total}` : `${i + 1}`;
      const size = Math.max(8, Math.min(20, opts.pageNumberSize));
      const tw = numFont.widthOfTextAtSize(label, size);
      const margin = 24;
      const x =
        opts.pageNumberPosition === 'bottom-center'
          ? (width - tw) / 2
          : width - tw - margin;
      const y = opts.pageNumberPosition === 'top-right' ? height - margin - size : margin;
      page.drawText(label, {
        x,
        y,
        size,
        font: numFont,
        color: rgb(0.25, 0.25, 0.25),
        opacity: 0.9,
      });
    }
  });

  const out = await doc.save();
  const baseName = file.name.replace(/\.pdf$/i, '') || 'document';
  const tags: string[] = [];
  if (text) tags.push('watermarked');
  if (opts.addPageNumbers) tags.push('numbered');
  return {
    blob: new Blob([out], { type: 'application/pdf' }),
    fileName: `${baseName}-${tags.join('-')}.pdf`,
    info: `${total} page${total === 1 ? '' : 's'} updated (${tags.join(' & ')})`,
  };
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadDataUrl(dataUrl: string, fileName: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
