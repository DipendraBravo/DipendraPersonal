import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNoteBySlug } from '../data/notes';
import { useSeo } from '../hooks/useSeo';
import { useJsonLd } from '../hooks/useJsonLd';
import MarkdownLite from '../components/Content/MarkdownLite';

const NoteDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const note = getNoteBySlug(slug);

  useSeo({
    title: note ? `${note.title} | Dipendra Tamang Notes` : 'Note Not Found | Dipendra Tamang',
    description: note?.description || 'The requested engineering note does not exist.',
    path: `/notes/${slug || ''}`,
    keywords: note?.tags.join(', '),
  });

  useJsonLd(
    'note-article',
    note
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: note.title,
          description: note.description,
          datePublished: note.date,
          dateModified: note.date,
          keywords: note.tags.join(', '),
          url: `https://dipendratamang.com.np/notes/${note.slug}`,
          mainEntityOfPage: `https://dipendratamang.com.np/notes/${note.slug}`,
          author: {
            '@type': 'Person',
            name: 'Dipendra Tamang',
            alternateName: 'Dipen',
            url: 'https://dipendratamang.com.np/',
          },
          publisher: {
            '@type': 'Person',
            name: 'Dipendra Tamang',
            url: 'https://dipendratamang.com.np/',
          },
        }
      : null
  );

  if (!note) {
    return (
      <div className="page-enter max-w-md mx-auto py-24 text-center space-y-5">
        <div className="font-display text-7xl font-bold text-[#1f4eff]">404</div>
        <h1 className="font-display text-2xl font-bold text-[#111111]">Note not found</h1>
        <p className="text-sm text-[#5a5a55]">This note does not exist or may have been moved.</p>
        <Link to="/notes" className="btn-cobalt px-6 py-3 text-xs font-mono-meta uppercase">
          All Notes
        </Link>
      </div>
    );
  }

  return (
    <article className="page-enter max-w-3xl mx-auto py-6 sm:py-10 space-y-8">
      <div className="space-y-4">
        <Link
          to="/notes"
          className="inline-flex items-center gap-2 text-xs font-mono-meta font-semibold uppercase tracking-[0.08em] text-[#1f4eff] hover:underline"
        >
          ← All Notes
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] font-mono-meta font-semibold px-2.5 py-1 rounded-full bg-[#f6f6f2] border border-[#e2e2da] text-[#333330]"
            >
              {tag}
            </span>
          ))}
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.03em] text-[#111111] leading-[1.08]">
          {note.title}
        </h1>
        <p className="text-base sm:text-lg text-[#5a5a55] leading-relaxed">{note.description}</p>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-meta text-[#888880] pt-2 border-t border-[#e2e2da]">
          <span className="font-semibold text-[#111111]">Dipendra Tamang (Dipen)</span>
          <span>·</span>
          <span>
            {new Date(note.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
          <span>·</span>
          <span>{note.readingTime}</span>
        </div>
      </div>

      <div className="bento-card p-6 sm:p-10">
        <MarkdownLite content={note.body} />
      </div>

      <div className="rounded-2xl bg-[#111111] text-white p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h2 className="font-display text-2xl font-bold">Found this useful?</h2>
          <p className="text-sm text-white/70 mt-1">
            Explore free browser tools or ask my AI Copilot about production SRE work.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {note.relatedTool && (
            <Link to={note.relatedTool.route} className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase">
              {note.relatedTool.label} →
            </Link>
          )}
          <Link
            to="/notes"
            className="px-5 py-2.5 rounded-full text-xs font-mono-meta uppercase font-semibold bg-white/10 hover:bg-white/20 border border-white/20 transition"
          >
            More Notes
          </Link>
        </div>
      </div>
    </article>
  );
};

export default NoteDetailPage;
