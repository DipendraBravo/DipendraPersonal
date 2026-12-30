import { useEffect } from 'react';

const SITE_ORIGIN = 'https://dipendratamang.com.np';
const DEFAULT_DESCRIPTION =
  'Dipendra Tamang (Dipen) — Lead Monitoring Engineer (Java), Observability & SRE in Kathmandu, Nepal. Portfolio, CV, SRE notes, and free browser tools: PDF, image, QR, Nepali date, dev toolbox & AI chat.';

export interface SeoOptions {
  title: string;
  description?: string;
  path?: string;
  keywords?: string;
}

function setMeta(selector: string, attribute: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    const match = selector.match(/name="([^"]+)"/) || selector.match(/property="([^"]+)"/);
    if (match) el.setAttribute(match[1].includes(':') ? 'property' : 'name', match[1]);
    document.head.appendChild(el);
  }
  el.setAttribute(attribute, value);
}

export function useSeo({ title, description = DEFAULT_DESCRIPTION, path = '/', keywords }: SeoOptions) {
  useEffect(() => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const fullUrl = `${SITE_ORIGIN}${cleanPath}`;

    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    if (keywords) setMeta('meta[name="keywords"]', 'content', keywords);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = fullUrl;

    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', fullUrl);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
  }, [title, description, path, keywords]);
}
