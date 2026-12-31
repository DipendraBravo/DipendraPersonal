export type ToolId =
  | 'pdf-to-word'
  | 'image-compressor'
  | 'ai-chat'
  | 'pdf-toolkit'
  | 'qr-code'
  | 'nepali-date'
  | 'dev-toolbox'
  | 'photo-studio'
  | 'screenshot-beautifier'
  | 'nepal-hub';

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolMeta {
  id: ToolId;
  label: string;
  blurb: string;
  title: string;
  description: string;
  keywords: string;
  accent: string;
  faqs: ToolFaq[];
}

export const TOOL_ORDER: ToolId[] = [
  'pdf-to-word',
  'image-compressor',
  'pdf-toolkit',
  'ai-chat',
  'qr-code',
  'nepali-date',
  'dev-toolbox',
  'photo-studio',
  'screenshot-beautifier',
  'nepal-hub',
];

export const TOOLS: Record<ToolId, ToolMeta> = {
  'pdf-to-word': {
    id: 'pdf-to-word',
    label: 'PDF to Word',
    blurb: 'Convert PDF into an editable .docx file right in your browser.',
    title: 'PDF to Word Converter (Free, In-Browser) | Dipendra Tamang',
    description:
      'Convert PDF to editable Word (.docx) 100% inside your browser. Private, instant and free — by Dipendra Tamang (Dipen).',
    keywords: 'PDF to Word, PDF to DOCX converter, free PDF converter, offline PDF to Word, Dipendra Tamang tools',
    accent: '#111111',
    faqs: [
      {
        q: 'Is this PDF to Word converter free?',
        a: 'Yes. It is completely free, needs no signup, and runs entirely inside your browser.',
      },
      {
        q: 'Are my PDF files uploaded anywhere?',
        a: 'No. The conversion happens on your device using client-side JavaScript, so your files never leave your browser.',
      },
    ],
  },
  'image-compressor': {
    id: 'image-compressor',
    label: 'Image Compressor',
    blurb: 'Compress JPG, PNG and WebP with quality control or exact KB target.',
    title: 'Image Compressor — Target KB & Quality | Dipendra Tamang',
    description:
      'Compress JPG, PNG and WebP images in your browser with quality slider, target KB size, resize and live preview. Free & private.',
    keywords: 'image compressor, compress JPG, compress PNG, compress WebP, reduce image size KB, free image optimizer',
    accent: '#1f4eff',
    faqs: [
      {
        q: 'Can I compress an image to an exact KB size?',
        a: 'Yes. Choose Target Size mode and enter a target in KB — the tool automatically finds a quality that gets as close as possible.',
      },
      {
        q: 'Does image compression reduce quality?',
        a: 'You control the trade-off. Use High Quality or a specific target KB and compare the side-by-side preview before downloading.',
      },
    ],
  },
  'pdf-toolkit': {
    id: 'pdf-toolkit',
    label: 'PDF Toolkit',
    blurb: 'Merge, split, organize & rotate, PDF → images, watermark, page numbers, images → PDF.',
    title: 'PDF Toolkit — Merge, Split, Organize, Watermark & PDF to Images | Dipendra Tamang',
    description:
      'Merge, split, reorder and rotate PDF pages, add watermarks and page numbers, convert PDF to PNG/JPG images, or turn images into a PDF — free and in your browser.',
    keywords: 'merge PDF, split PDF, organize PDF pages, rotate PDF, watermark PDF, add page numbers PDF, PDF to images, PDF to JPG, images to PDF, free PDF tools',
    accent: '#059669',
    faqs: [
      {
        q: 'How do I merge multiple PDF files for free?',
        a: 'Open the PDF Toolkit, pick Merge, select two or more PDFs, arrange the order, and click Merge. Everything runs locally in your browser.',
      },
      {
        q: 'How do I extract or reorder pages from a PDF?',
        a: 'Use Split / Extract to pull out a range like 1-3 or 2,4-6, or use Organize & Rotate to preview thumbnails, reorder, rotate 90° and delete pages before exporting.',
      },
      {
        q: 'Can I convert PDF pages to images or add a watermark?',
        a: 'Yes. PDF → Images renders pages as PNG or JPG at up to 3× resolution, and Watermark & Numbers stamps custom text and page numbers. Nothing is uploaded.',
      },
    ],
  },
  'ai-chat': {
    id: 'ai-chat',
    label: 'AI Copilot',
    blurb: 'Chat with a free AI model about Dipendra (Dipen) or anything else.',
    title: 'AI Portfolio Copilot Chat | Ask Dipendra Tamang (Dipen)',
    description:
      'Chat with a free AI Copilot about Dipendra Tamang — Java, Monitoring, SRE, skills, experience, CV and free browser utilities.',
    keywords: 'AI chat, free AI chat, portfolio AI assistant, ask about Dipendra Tamang, free copilot',
    accent: '#1f4eff',
    faqs: [
      {
        q: 'Is the AI chat free and do I need an API key?',
        a: 'Yes, it is free with no signup or API key. It uses keyless free AI providers with automatic fallback and may occasionally rate-limit.',
      },
      {
        q: 'What can I ask the AI copilot?',
        a: 'Ask about Dipendra (Dipen), his career, skills, projects, or contact details — or any general question. Replies are in English.',
      },
    ],
  },
  'qr-code': {
    id: 'qr-code',
    label: 'QR Generator',
    blurb: 'Generate and download crisp QR codes for links, text or WiFi.',
    title: 'Free QR Code Generator (PNG & SVG, No Signup) | Dipendra Tamang',
    description:
      'Create custom QR codes for links, text, email, phone, or WiFi in your browser. Download PNG or SVG — free, instant, no tracking.',
    keywords: 'QR code generator, free QR code, QR code PNG, QR code SVG, WiFi QR code, Dipendra Tamang tools',
    accent: '#111111',
    faqs: [
      {
        q: 'Are these QR codes free for commercial use?',
        a: 'Yes. QR codes generated here are yours to use anywhere, and the generation happens entirely on your device.',
      },
      {
        q: 'How do I create a WiFi QR code?',
        a: 'Select the WiFi tab, enter your network name, password and security type, then generate and download the QR code.',
      },
    ],
  },
  'nepali-date': {
    id: 'nepali-date',
    label: 'Nepali Date',
    blurb: 'Convert Bikram Sambat (BS) dates to English (AD) dates and back.',
    title: 'Nepali Date Converter (BS to AD & AD to BS) | Dipendra Tamang',
    description:
      'Convert Nepali Bikram Sambat dates to English AD dates and English dates to Nepali BS instantly. Free, accurate, browser-based date converter.',
    keywords: 'Nepali date converter, BS to AD, AD to BS, Nepali calendar, Bikram Sambat converter, Nepal date',
    accent: '#ff3b1f',
    faqs: [
      {
        q: 'Which years does the Nepali date converter support?',
        a: 'It converts Bikram Sambat dates between 2000 BS and 2090 BS using a reliable calendar library.',
      },
      {
        q: 'Is the Nepali date conversion accurate?',
        a: 'Yes, it uses the standard Nepali calendar (Bikram Sambat) data and handles month lengths and weekdays correctly.',
      },
    ],
  },
  'dev-toolbox': {
    id: 'dev-toolbox',
    label: 'Dev Toolbox',
    blurb: 'JSON, Base64, passwords, hashes, word count, units, case, diff, JWT, regex, cron & JSON ↔ YAML.',
    title: 'Developer & Text Toolbox — JSON, JWT, Regex, Cron, Diff & YAML | Dipendra Tamang',
    description:
      'Free browser toolbox with 12 tools: JSON formatter, Base64, password generator, SHA-256 hash, word counter, unit converter, case converter, diff checker, JWT decoder, regex tester, cron explainer and JSON ↔ YAML.',
    keywords: 'JSON formatter, JSON validator, YAML to JSON, JSON to YAML, Base64 encoder, password generator, SHA-256 hash, word counter, unit converter, case converter, diff checker, JWT decoder, regex tester, cron expression explainer',
    accent: '#1f4eff',
    faqs: [
      {
        q: 'Is my data safe in the dev toolbox?',
        a: 'Yes. Every operation (JSON, YAML, Base64, hashing, JWT decoding, regex, cron, password generation) runs locally in your browser. Nothing is sent to a server.',
      },
      {
        q: 'How are passwords generated?',
        a: 'Passwords use your browser’s cryptographically secure random number generator (crypto.getRandomValues) and never leave your device.',
      },
      {
        q: 'Does the JWT decoder verify signatures?',
        a: 'No. It decodes the header and payload and shows expiry status locally, but it does not verify the signature. Never paste live production secrets.',
      },
    ],
  },
  'photo-studio': {
    id: 'photo-studio',
    label: 'Photo Studio',
    blurb: 'Passport & visa photo maker with A4 print sheets, plus bulk image convert & EXIF stripper.',
    title: 'Passport Photo Maker & Bulk Image Converter (Strip EXIF) | Dipendra Tamang',
    description:
      'Create print-ready Nepal passport, US visa/DV, Schengen or Loksewa photos at 300 DPI with A4 print sheets, or bulk-convert images and strip EXIF/GPS metadata — free, in your browser.',
    keywords: 'passport photo maker, Nepal passport photo size, US visa photo 2x2, A4 passport photo sheet, bulk image converter, WebP to JPG, strip EXIF, remove GPS metadata',
    accent: '#1f4eff',
    faqs: [
      {
        q: 'What photo sizes does the passport maker support?',
        a: 'It includes presets for Nepal Passport/MRP (35 × 45 mm), US Visa/DV (51 × 51 mm), Schengen/EU/India (35 × 45 mm) and Loksewa/square forms (35 × 35 mm) at 300 DPI.',
      },
      {
        q: 'Can I print multiple photos on one A4 sheet?',
        a: 'Yes. Choose 6, 8 or 12 copies and download a single A4 sheet at 300 DPI with optional thin cut lines.',
      },
      {
        q: 'Does bulk conversion remove location metadata?',
        a: 'Yes. Images are redrawn through your browser canvas, which automatically strips EXIF, GPS, camera and timestamp metadata.',
      },
    ],
  },
  'screenshot-beautifier': {
    id: 'screenshot-beautifier',
    label: 'Screenshot Beautifier',
    blurb: 'Turn plain screenshots into gradient mockups — upload or just paste with Ctrl+V.',
    title: 'Screenshot Beautifier — Gradient Mockups & Window Frames | Dipendra Tamang',
    description:
      'Beautify screenshots with gradient backgrounds, padding, rounded corners, shadows and a window frame. Paste directly with Ctrl+V and download 2× PNG — free and private.',
    keywords: 'screenshot beautifier, screenshot mockup generator, gradient screenshot, window frame screenshot, paste screenshot, social media screenshot, free screenshot editor',
    accent: '#ff3b1f',
    faqs: [
      {
        q: 'Do I need to upload my screenshot?',
        a: 'No. You can upload a file or simply press Ctrl+V to paste a screenshot directly from your clipboard; everything is rendered locally in your browser.',
      },
      {
        q: 'Which export options are available?',
        a: 'Download 1× or 2× HD PNG, or copy the finished image straight back to your clipboard for LinkedIn, X, GitHub or docs.',
      },
    ],
  },
  'nepal-hub': {
    id: 'nepal-hub',
    label: 'Nepal Hub',
    blurb: 'Land area converter (Ropani/Bigha), Romanized Nepali typing, EMI & Nepal tax estimator.',
    title: 'Nepal Utilities — Land Converter, Nepali Typing, EMI & Tax | Dipendra Tamang',
    description:
      'Free Nepal utilities: Ropani–Aana–Paisa–Dam and Bigha–Kattha–Dhur land converter, Romanized Nepali to Unicode typing, loan EMI calculator and Nepal income tax estimator.',
    keywords: 'Ropani to Aana, Bigha to Kattha, Dhur converter, Nepali land converter, Romanized Nepali to Unicode, Nepali typing tool, loan EMI calculator Nepal, Nepal income tax calculator',
    accent: '#ff3b1f',
    faqs: [
      {
        q: 'How are land units converted?',
        a: 'It uses standard Nepali factors: 1 Ropani = 16 Aana = 5476 sq.ft, 1 Aana = 4 Paisa, 1 Paisa = 4 Dam, and 1 Bigha = 20 Kattha = 72900 sq.ft, 1 Kattha = 20 Dhur.',
      },
      {
        q: 'How do I type बिना special keyboard in Nepali?',
        a: 'Type Romanized Nepali and the tool converts it to Unicode on the fly. Use capital T, D, N, S for retroflex letters, * for अनुस्वार (ं), ^ for चन्द्रविन्दु (ँ) and | for पूर्णविराम (।).',
      },
      {
        q: 'Is the Nepal income tax estimate official?',
        a: 'No. It is an estimate using common standard slabs (1%, 10%, 20%, 30%, 36%) for planning. Verify exact SSF, CIT and current fiscal-year rules with your accountant or IRD Nepal.',
      },
    ],
  },
};

export function isToolId(value: string | undefined | null): value is ToolId {
  return !!value && (TOOL_ORDER as string[]).includes(value);
}
