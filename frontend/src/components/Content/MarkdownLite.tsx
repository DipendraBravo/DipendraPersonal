import React from 'react';

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-[#f6f6f2] border border-[#e2e2da] text-[0.88em] font-mono-meta text-[#1f4eff]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

/**
 * Tiny safe markdown renderer for Notes articles.
 * Supports headings (##, ###), bullet lists (-, *, [ ] checkbox), numbered lists,
 * blockquotes (>), fenced code blocks, and inline **bold** / `code`.
 * No raw HTML injection.
 */
const MarkdownLite: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={key++}
          className="rounded-xl bg-[#111111] text-[#f6f6f2] p-4 overflow-x-auto text-xs sm:text-sm leading-relaxed"
        >
          <code className="font-mono-meta">{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3 key={key++} className="font-display text-xl sm:text-2xl font-bold text-[#111111] pt-2">
          {renderInline(trimmed.slice(4), `h3-${key}`)}
        </h3>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2 key={key++} className="font-display text-2xl sm:text-3xl font-bold text-[#111111] pt-4">
          {renderInline(trimmed.slice(3), `h2-${key}`)}
        </h2>
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={key++}
          className="border-l-4 border-[#1f4eff] bg-[#eef2ff] px-4 py-3 rounded-r-xl text-sm sm:text-base text-[#222220] italic"
        >
          {renderInline(trimmed.slice(2), `q-${key}`)}
        </blockquote>
      );
      i += 1;
      continue;
    }

    // Unordered list (including checklist items)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^[-*]\s+/, '');
        const checklist = itemText.match(/^\[( |x)\]\s+(.*)$/i);
        items.push(
          <li key={key++} className="flex items-start gap-2.5">
            {checklist ? (
              <span
                className={`mt-0.5 h-4 w-4 shrink-0 rounded border flex items-center justify-center text-[10px] font-bold ${
                  checklist[1].toLowerCase() === 'x'
                    ? 'bg-[#059669] border-[#059669] text-white'
                    : 'border-[#c8c8be] bg-white text-transparent'
                }`}
              >
                ✓
              </span>
            ) : (
              <span className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f4eff]" />
            )}
            <span>{renderInline(checklist ? checklist[2] : itemText, `li-${key}`)}</span>
          </li>
        );
        i += 1;
      }
      blocks.push(
        <ul key={key++} className="space-y-2 text-sm sm:text-base text-[#333330] leading-relaxed">
          {items}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^\d+\.\s+/, '');
        items.push(
          <li key={key++} className="flex items-start gap-2.5">
            <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-[#eef2ff] text-[#1f4eff] text-[11px] font-mono-meta font-bold flex items-center justify-center">
              {items.length + 1}
            </span>
            <span>{renderInline(itemText, `oli-${key}`)}</span>
          </li>
        );
        i += 1;
      }
      blocks.push(
        <ol key={key++} className="space-y-2 text-sm sm:text-base text-[#333330] leading-relaxed">
          {items}
        </ol>
      );
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const paragraph: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(##|###|>|[-*]\s|\d+\.\s|```)/.test(lines[i].trim())
    ) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={key++} className="text-sm sm:text-base text-[#333330] leading-relaxed">
        {renderInline(paragraph.join(' '), `p-${key}`)}
      </p>
    );
  }

  return <div className="space-y-4">{blocks}</div>;
};

export default MarkdownLite;
