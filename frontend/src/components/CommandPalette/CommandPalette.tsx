import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TOOL_ORDER, TOOLS } from '../../data/tools';
import { NOTES } from '../../data/notes';
import { PROFILE } from '../../data/portfolioData';
import { downloadVCard } from '../../utils/vcard';

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords: string;
  run: () => void;
}

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const close = () => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-command-palette', onOpenEvent as EventListener);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-command-palette', onOpenEvent as EventListener);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (path: string) => () => {
      close();
      navigate(path);
    };
    return [
      { id: 'home', group: 'Pages', label: 'Portfolio Home', hint: 'Dipendra Tamang (Dipen)', keywords: 'home about portfolio dipendra dipen resume', run: go('/') },
      { id: 'cv', group: 'Pages', label: 'Online CV / Resume', hint: 'Print or save as PDF', keywords: 'cv resume print pdf curriculum vitae', run: go('/cv') },
      { id: 'notes', group: 'Pages', label: 'Engineering Notes', hint: 'Java, SRE & observability articles', keywords: 'blog notes articles java sre grafana spring boot', run: go('/notes') },
      ...TOOL_ORDER.map<PaletteItem>((id) => ({
        id: `tool-${id}`,
        group: 'Free Tools',
        label: TOOLS[id].label,
        hint: TOOLS[id].blurb,
        keywords: `${TOOLS[id].label} ${TOOLS[id].blurb} ${id} utility tool free`,
        run: go(`/utilities/${id}`),
      })),
      ...NOTES.map<PaletteItem>((note) => ({
        id: `note-${note.slug}`,
        group: 'Notes',
        label: note.title,
        hint: note.readingTime,
        keywords: `${note.title} ${note.description} ${note.tags.join(' ')}`,
        run: go(`/notes/${note.slug}`),
      })),
      {
        id: 'action-cv',
        group: 'Actions',
        label: 'Download CV (PDF)',
        hint: PROFILE.cvFileName,
        keywords: 'download cv resume pdf',
        run: () => {
          close();
          const a = document.createElement('a');
          a.href = PROFILE.cvUrl;
          a.download = PROFILE.cvFileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
        },
      },
      {
        id: 'action-vcard',
        group: 'Actions',
        label: 'Save Contact (.vcf)',
        hint: 'Add Dipen to your contacts',
        keywords: 'contact vcard vcf save phone email address book',
        run: () => {
          close();
          downloadVCard();
        },
      },
      {
        id: 'action-email',
        group: 'Actions',
        label: `Copy Email (${PROFILE.email})`,
        hint: 'Copy to clipboard',
        keywords: 'email contact copy mail reach out',
        run: () => {
          close();
          navigator.clipboard?.writeText(PROFILE.email);
        },
      },
    ];
  }, [navigate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => `${item.label} ${item.hint || ''} ${item.keywords}`.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filtered[activeIndex];
      if (item) item.run();
    }
  };

  // Group items while preserving filtered order
  const groups: Array<{ name: string; entries: Array<{ item: PaletteItem; index: number }> }> = [];
  filtered.forEach((item, index) => {
    let group = groups.find((g) => g.name === item.group);
    if (!group) {
      group = { name: item.group, entries: [] };
      groups.push(group);
    }
    group.entries.push({ item, index });
  });

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex items-start justify-center p-4 pt-[12vh] no-print"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white border border-[#e2e2da] shadow-2xl overflow-hidden page-enter"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e2e2da]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4 text-[#888880] shrink-0" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools, notes, pages, actions…"
            className="flex-grow text-sm text-[#111111] bg-transparent focus:outline-none placeholder:text-[#999992]"
          />
          <kbd className="hidden sm:inline-block text-[10px] font-mono-meta px-1.5 py-0.5 rounded border border-[#e2e2da] text-[#888880]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-[#888880]">
              No results for &ldquo;{query}&rdquo;. Try &ldquo;PDF&rdquo;, &ldquo;AI&rdquo;, &ldquo;QR&rdquo; or &ldquo;CV&rdquo;.
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.name} className="mb-2 last:mb-0">
                <div className="px-3 pt-2 pb-1 text-[10px] font-mono-meta font-semibold uppercase tracking-[0.12em] text-[#999992]">
                  {group.name}
                </div>
                {group.entries.map(({ item, index }) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={item.run}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition cursor-pointer ${
                      index === activeIndex ? 'bg-[#eef2ff] text-[#1f4eff]' : 'text-[#111111] hover:bg-[#f6f6f2]'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold truncate">{item.label}</span>
                      {item.hint && (
                        <span className={`block text-[11px] font-mono-meta truncate ${index === activeIndex ? 'text-[#1f4eff]/80' : 'text-[#888880]'}`}>
                          {item.hint}
                        </span>
                      )}
                    </span>
                    <span className="text-xs font-mono-meta shrink-0 opacity-60">↵</span>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[#e2e2da] bg-[#f6f6f2] flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-mono-meta text-[#888880]">
          <span>↑ ↓ navigate</span>
          <span>↵ open</span>
          <span>esc close</span>
          <span className="ml-auto">Ctrl / ⌘ + K anywhere</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
