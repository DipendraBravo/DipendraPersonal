import { useEffect } from 'react';

/**
 * Injects a JSON-LD structured data block into <head> for the current page
 * and removes it on unmount. Safe for client-side route changes.
 */
export function useJsonLd(id: string, data: Record<string, unknown> | null) {
  const serialized = data ? JSON.stringify(data) : null;

  useEffect(() => {
    if (!serialized) return;
    const scriptId = `jsonld-${id}`;
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = scriptId;
      document.head.appendChild(script);
    }
    script.textContent = serialized;

    return () => {
      const el = document.getElementById(scriptId);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    };
  }, [id, serialized]);
}
