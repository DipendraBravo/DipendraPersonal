/** Client-side PDF utilities backed by lazily-loaded pdf-lib. */

export interface PdfToolResult {
  blob: Blob;
  fileName: string;
  info: string;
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

  // Convert other browser-supported images (e.g. WebP) to PNG via canvas.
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
