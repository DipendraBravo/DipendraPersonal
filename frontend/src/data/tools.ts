export type ToolId =
  | 'pdf-to-word'
  | 'image-compressor'
  | 'ai-chat'
  | 'pdf-toolkit'
  | 'qr-code'
  | 'nepali-date'
  | 'dev-toolbox';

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
    blurb: 'Merge PDFs, split page ranges, and turn images into a PDF.',
    title: 'PDF Merge, Split & Images to PDF | Dipendra Tamang',
    description:
      'Merge multiple PDFs, split PDFs by page range, or convert JPG/PNG images into a single PDF — free, private, in-browser.',
    keywords: 'merge PDF, split PDF, PDF page extract, images to PDF, JPG to PDF, free PDF tools',
    accent: '#059669',
    faqs: [
      {
        q: 'How do I merge multiple PDF files for free?',
        a: 'Open the PDF Toolkit, pick Merge, select two or more PDFs, arrange the order, and click Merge. Everything runs locally in your browser.',
      },
      {
        q: 'How do I extract pages from a PDF?',
        a: 'Use the Split mode and enter a range like 1-3 or 2,4-6. You can download the selected pages as a new PDF.',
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
    blurb: 'JSON formatter, Base64, passwords, hashes, word counter & unit converter.',
    title: 'Developer & Text Toolbox — JSON, Base64, Hash, Password | Dipendra Tamang',
    description:
      'Free browser toolbox: JSON formatter and validator, Base64 encoder, password generator, SHA-256 hash, word counter, and unit converter.',
    keywords: 'JSON formatter, JSON validator, Base64 encoder, password generator, SHA-256 hash generator, word counter, unit converter',
    accent: '#1f4eff',
    faqs: [
      {
        q: 'Is my data safe in the dev toolbox?',
        a: 'Yes. Every operation (JSON formatting, Base64, hashing, password generation) runs locally in your browser. Nothing is sent to a server.',
      },
      {
        q: 'How are passwords generated?',
        a: 'Passwords use your browser’s cryptographically secure random number generator (crypto.getRandomValues) and never leave your device.',
      },
    ],
  },
};

export function isToolId(value: string | undefined | null): value is ToolId {
  return !!value && (TOOL_ORDER as string[]).includes(value);
}
