import React from 'react';
import { Link } from 'react-router-dom';
import { NOTES } from '../data/notes';
import { useSeo } from '../hooks/useSeo';
import { useJsonLd } from '../hooks/useJsonLd';

const NotesPage: React.FC = () => {
  useSeo({
    title: 'Notes on Java, SRE & Observability | Dipendra Tamang (Dipen)',
    description:
      'Practical engineering notes by Dipendra Tamang (Dipen) on production incident RCA, Spring Boot observability, Grafana dashboards, Java and SRE.',
    path: '/notes',
    keywords: 'Dipendra Tamang blog, SRE notes, Java observability, Grafana dashboards, Spring Boot logging, incident RCA',
  });

  useJsonLd('notes-list', {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Dipendra Tamang (Dipen) — Engineering Notes',
    url: 'https://dipendratamang.com.np/notes',
    author: {
      '@type': 'Person',
      name: 'Dipendra Tamang',
      alternateName: 'Dipen',
      url: 'https://dipendratamang.com.np/',
    },
    blogPost: NOTES.map((n) => ({
      '@type': 'BlogPosting',
      headline: n.title,
      description: n.description,
      datePublished: n.date,
      url: `https://dipendratamang.com.np/notes/${n.slug}`,
    })),
  });

  return (
    <div className="page-enter max-w-5xl mx-auto py-6 sm:py-10 space-y-10">
      <header className="space-y-3">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#eef2ff] text-[#1f4eff] text-xs font-mono-meta font-semibold uppercase tracking-[0.08em]">
          Notes · Java · SRE · Observability
        </span>
        <h1 className="font-display font-bold text-4xl sm:text-6xl tracking-[-0.03em] text-[#111111]">
          Engineering Notes<span className="text-[#1f4eff]">.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#5a5a55] max-w-2xl leading-relaxed">
          Practical lessons from production monitoring, incident response, Java services and observability —
          written by Dipendra Tamang (Dipen).
        </p>
      </header>

      <div className="grid gap-5">
        {NOTES.map((note) => (
          <Link
            key={note.slug}
            to={`/notes/${note.slug}`}
            className="bento-card p-6 sm:p-8 flex flex-col gap-4 group"
          >
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-meta font-semibold uppercase tracking-[0.08em]">
              <span
                className="px-2.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: note.accent }}
              >
                {note.tags[0]}
              </span>
              <span className="text-[#888880]">
                {new Date(note.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <span className="text-[#888880]">· {note.readingTime}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] group-hover:text-[#1f4eff] transition-colors">
              {note.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5a5a55] leading-relaxed">{note.description}</p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e2e2da]">
              <div className="flex flex-wrap gap-2">
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-mono-meta px-2.5 py-1 rounded-full bg-[#f6f6f2] border border-[#e2e2da] text-[#333330]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <span className="text-xs font-mono-meta font-semibold uppercase text-[#1f4eff]">
                Read note →
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-[#e2e2da] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111111]">Want to talk shop?</h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Ask the portfolio AI Copilot about my SRE and Java experience, or reach out directly.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/utilities/ai-chat" className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase">
            Ask AI Copilot →
          </Link>
          <Link to="/" className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase">
            Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotesPage;
