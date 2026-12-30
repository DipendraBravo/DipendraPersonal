import * as pdfjsLib from 'pdfjs-dist';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  PageBreak,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

export interface ConversionResult {
  blob: Blob;
  fileName: string;
  pageCount: number;
  wordCount: number;
  previewText: string;
}

interface PdfSpan {
  x: number;
  endX: number;
  y: number;
  str: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  fontFamily: string;
}

interface PdfLine {
  y: number;
  minX: number;
  maxX: number;
  maxFontSize: number;
  spans: PdfSpan[];
}

const ptToTwip = (pt: number) => Math.max(0, Math.round(pt * 20));
const ptToHalfPt = (pt: number) => Math.max(12, Math.round(pt * 2));

const BULLET_REGEX = /^([•●▪◦‣\-–—*])\s*(.+)$/;
const URL_REGEX = /(https?:\/\/[^\s,)]+)/g;

function detectFontStyle(fontName: string, styleFamily?: string) {
  const combined = `${fontName} ${styleFamily || ''}`.toLowerCase();
  const bold =
    combined.includes('bold') ||
    combined.includes('black') ||
    combined.includes('heavy') ||
    combined.includes('semibold') ||
    combined.includes('demi');
  const italic = combined.includes('italic') || combined.includes('oblique');

  let fontFamily = 'Calibri';
  if (combined.includes('times') || combined.includes('serif') || combined.includes('georgia')) {
    fontFamily = 'Georgia';
  } else if (
    combined.includes('mono') ||
    combined.includes('courier') ||
    combined.includes('consolas')
  ) {
    fontFamily = 'Consolas';
  } else if (combined.includes('arial') || combined.includes('helvetica')) {
    fontFamily = 'Arial';
  }
  return { bold, italic, fontFamily };
}

function buildTextRuns(
  text: string,
  opts: { fontSize: number; bold: boolean; italic: boolean; fontFamily: string }
) {
  const parts = text.split(URL_REGEX);
  const children: (TextRun | ExternalHyperlink)[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (/^https?:\/\//.test(part)) {
      children.push(
        new ExternalHyperlink({
          link: part,
          children: [
            new TextRun({
              text: part,
              size: ptToHalfPt(opts.fontSize),
              font: opts.fontFamily,
              bold: opts.bold,
              italics: opts.italic,
              color: '1D4ED8',
              underline: {},
            }),
          ],
        })
      );
    } else {
      children.push(
        new TextRun({
          text: part,
          size: ptToHalfPt(opts.fontSize),
          font: opts.fontFamily,
          bold: opts.bold,
          italics: opts.italic,
        })
      );
    }
  }
  return children;
}

function isLikelyHorizontalRule(text: string) {
  return text.length >= 6 && /^[_─━—–=-]+$/.test(text.trim());
}

export async function convertPdfToWord(
  file: File,
  onProgress?: (percent: number, status: string) => void
): Promise<ConversionResult> {
  onProgress?.(8, 'Loading PDF document...');
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const totalPages = pdf.numPages;

  const firstPage = await pdf.getPage(1);
  const firstViewport = firstPage.getViewport({ scale: 1 });
  const pageWidthPt = firstViewport.width;
  const pageHeightPt = firstViewport.height;

  const docChildren: Paragraph[] = [];
  const previewPages: string[] = [];
  let totalWords = 0;

  let marginLeftPt = 42;
  let marginRightPt = 42;
  const marginTopPt = 38;
  const marginBottomPt = 36;

  const firstContent = await firstPage.getTextContent();
  const xCoords: number[] = [];
  const xEnds: number[] = [];
  for (const item of firstContent.items) {
    if (!('str' in item) || !item.str.trim()) continue;
    const x = item.transform[4] ?? 0;
    const w = item.width ?? 0;
    if (x > 10 && x < pageWidthPt - 10) {
      xCoords.push(x);
      xEnds.push(x + w);
    }
  }
  if (xCoords.length > 0) {
    marginLeftPt = Math.max(24, Math.min(72, Math.floor(Math.min(...xCoords))));
    marginRightPt = Math.max(
      24,
      Math.min(72, Math.floor(pageWidthPt - Math.max(...xEnds)))
    );
  }
  const contentWidthPt = pageWidthPt - marginLeftPt - marginRightPt;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    onProgress?.(
      Math.round(12 + (pageNum / totalPages) * 76),
      `Analyzing layout & styles on page ${pageNum} of ${totalPages}...`
    );

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const styles = content.styles || {};

    const lines: PdfLine[] = [];
    for (const raw of content.items) {
      if (!('str' in raw)) continue;
      if (!raw.str || !raw.str.replace(/\s/g, '')) continue;

      const x = raw.transform[4] ?? 0;
      const y = raw.transform[5] ?? 0;
      const w = raw.width ?? 0;
      const fontSize = Math.max(
        6,
        Math.min(36, Math.abs(raw.height || raw.transform[0] || 10.5))
      );
      const styleInfo = styles[raw.fontName];
      const { bold, italic, fontFamily } = detectFontStyle(
        raw.fontName || '',
        styleInfo?.fontFamily
      );

      const span: PdfSpan = {
        x,
        endX: x + w,
        y,
        str: raw.str,
        fontSize,
        bold,
        italic,
        fontFamily,
      };

      let line = lines.find((l) => Math.abs(l.y - y) <= Math.max(2.5, fontSize * 0.35));
      if (!line) {
        line = {
          y,
          minX: x,
          maxX: x + w,
          maxFontSize: fontSize,
          spans: [span],
        };
        lines.push(line);
      } else {
        line.minX = Math.min(line.minX, x);
        line.maxX = Math.max(line.maxX, x + w);
        line.maxFontSize = Math.max(line.maxFontSize, fontSize);
        line.spans.push(span);
      }
    }

    lines.sort((a, b) => b.y - a.y);

    const pagePreviewLines: string[] = [];
    let prevY: number | null = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      line.spans.sort((a, b) => a.x - b.x);

      let spaceBeforePt = 0;
      if (prevY !== null) {
        const yGap = prevY - line.y;
        const extraGap = yGap - line.maxFontSize * 1.15;
        if (extraGap > 2) {
          spaceBeforePt = Math.min(28, extraGap);
        }
      }
      prevY = line.y;

      let largestGap = 0;
      let gapIndex = -1;
      for (let s = 1; s < line.spans.length; s++) {
        const gap = line.spans[s].x - line.spans[s - 1].endX;
        if (gap > largestGap) {
          largestGap = gap;
          gapIndex = s;
        }
      }

      const fullLineText = line.spans
        .map((s) => s.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (!fullLineText) continue;
      pagePreviewLines.push(fullLineText);
      totalWords += fullLineText.split(/\s+/).filter(Boolean).length;

      if (isLikelyHorizontalRule(fullLineText)) {
        docChildren.push(
          new Paragraph({
            spacing: { before: ptToTwip(2), after: ptToTwip(4) },
            border: {
              bottom: {
                color: '2E4C80',
                style: BorderStyle.SINGLE,
                size: 6,
                space: 1,
              },
            },
            children: [],
          })
        );
        continue;
      }

      const lineCenter = (line.minX + line.maxX) / 2;
      const pageCenter = viewport.width / 2;
      const lineWidth = line.maxX - line.minX;
      const isCentered =
        lineWidth < contentWidthPt * 0.85 &&
        Math.abs(lineCenter - pageCenter) < 18 &&
        largestGap < 45;

      const hasRightSplit = !isCentered && gapIndex > 0 && largestGap > 48;
      const indentOffsetPt = Math.max(0, line.minX - marginLeftPt);

      if (hasRightSplit) {
        const leftSpans = line.spans.slice(0, gapIndex);
        const rightSpans = line.spans.slice(gapIndex);

        const runs: (TextRun | ExternalHyperlink)[] = [];
        for (const sp of leftSpans) {
          runs.push(...buildTextRuns(sp.str, sp));
        }
        runs.push(new TextRun({ text: '\t' }));
        for (const sp of rightSpans) {
          runs.push(...buildTextRuns(sp.str, sp));
        }

        docChildren.push(
          new Paragraph({
            spacing: {
              before: ptToTwip(spaceBeforePt),
              after: ptToTwip(2),
            },
            tabStops: [
              {
                type: TabStopType.RIGHT,
                position: ptToTwip(contentWidthPt) || TabStopPosition.MAX,
              },
            ],
            children: runs,
          })
        );
        continue;
      }

      const bulletMatch = fullLineText.match(BULLET_REGEX);
      if (bulletMatch && !isCentered) {
        const bulletBody = bulletMatch[2].trim();
        const refSpan = line.spans[line.spans.length - 1];
        const runs = buildTextRuns(bulletBody, {
          fontSize: refSpan.fontSize,
          bold: false,
          italic: refSpan.italic,
          fontFamily: refSpan.fontFamily,
        });

        docChildren.push(
          new Paragraph({
            spacing: {
              before: ptToTwip(Math.min(4, spaceBeforePt)),
              after: ptToTwip(2),
              line: 260,
            },
            indent: {
              left: ptToTwip(Math.max(16, indentOffsetPt + 12)),
              hanging: ptToTwip(12),
            },
            children: [
              new TextRun({
                text: '•\t',
                size: ptToHalfPt(refSpan.fontSize),
                font: refSpan.fontFamily,
              }),
              ...runs,
            ],
          })
        );
        continue;
      }

      const runs: (TextRun | ExternalHyperlink)[] = [];
      for (let s = 0; s < line.spans.length; s++) {
        const sp = line.spans[s];
        const prev = line.spans[s - 1];
        const needsSpace =
          prev && sp.x - prev.endX > 1.8 && !prev.str.endsWith(' ') && !sp.str.startsWith(' ');
        const text = needsSpace ? ` ${sp.str}` : sp.str;
        runs.push(...buildTextRuns(text, sp));
      }

      const isSectionHeader =
        !isCentered &&
        fullLineText.length >= 4 &&
        fullLineText.length <= 42 &&
        fullLineText === fullLineText.toUpperCase() &&
        /[A-Z]{3,}/.test(fullLineText) &&
        (line.spans.some((s) => s.bold) || spaceBeforePt >= 6);

      docChildren.push(
        new Paragraph({
          alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
          spacing: {
            before: ptToTwip(spaceBeforePt),
            after: ptToTwip(isSectionHeader ? 4 : 2),
          },
          indent:
            !isCentered && indentOffsetPt > 14
              ? { left: ptToTwip(Math.min(40, indentOffsetPt)) }
              : undefined,
          border: isSectionHeader
            ? {
                bottom: {
                  color: '4A6FA5',
                  style: BorderStyle.SINGLE,
                  size: 6,
                  space: 2,
                },
              }
            : undefined,
          children: runs,
        })
      );
    }

    if (pagePreviewLines.length === 0) {
      docChildren.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `[Page ${pageNum}: No selectable text found — scanned/image PDFs require OCR.]`,
              italics: true,
              color: '666666',
            }),
          ],
        })
      );
    }

    previewPages.push(`--- Page ${pageNum} ---\n${pagePreviewLines.join('\n')}`);

    if (pageNum < totalPages) {
      docChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }
  }

  onProgress?.(94, 'Generating formatted Word (.docx)...');

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: ptToTwip(pageWidthPt),
              height: ptToTwip(pageHeightPt),
            },
            margin: {
              top: ptToTwip(marginTopPt),
              right: ptToTwip(marginRightPt),
              bottom: ptToTwip(marginBottomPt),
              left: ptToTwip(marginLeftPt),
            },
          },
        },
        children: docChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const baseName = file.name.replace(/\.pdf$/i, '') || 'converted-document';
  onProgress?.(100, 'Done!');

  return {
    blob,
    fileName: `${baseName}.docx`,
    pageCount: totalPages,
    wordCount: totalWords,
    previewText: previewPages.join('\n\n'),
  };
}
