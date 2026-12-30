import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage, ChatRateLimitError, ChatReply, sendChatMessage } from '../../utils/aiChat';

const SUGGESTIONS = [
  'Introduce Dipendra Tamang (Dipen)',
  'What is Dipendra’s experience in SRE and monitoring?',
  'List his technical skills',
  'Share contact and CV details',
  'What free tools are available here?',
];

const WELCOME: ChatMessage = {
  role: 'assistant',
  content:
    'Hi! I am **Dipendra (Dipen)’s portfolio AI Copilot**. Ask me about his career, skills, projects, contact details, or anything else — I reply in English.\n\n*Powered by free demo models, so occasional rate limits may apply.*',
};

/** Safe tiny formatter: **bold**, `code`, and bullet lines (no raw HTML). */
function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="px-1 py-0.5 rounded bg-black/10 text-[0.9em] font-mono-meta">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function FormattedText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        const bullet = trimmed.match(/^[-*•]\s+(.*)$/);
        if (bullet) {
          return (
            <div key={idx} className="flex gap-2">
              <span className="text-[#1f4eff] font-bold">•</span>
              <span>{renderInline(bullet[1])}</span>
            </div>
          );
        }
        return <div key={idx}>{renderInline(line)}</div>;
      })}
    </div>
  );
}

export const AiChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [lastProvider, setLastProvider] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy, error]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || busy || cooldown > 0) return;

    const nextHistory: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const reply: ChatReply = await sendChatMessage(nextHistory, controller.signal);
      setLastProvider(reply.provider);
      setMessages((prev) => [...prev, { role: 'assistant', content: reply.text }]);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) => [...prev, { role: 'assistant', content: '*Response stopped.*' }]);
      } else if (err instanceof ChatRateLimitError) {
        setError(err.message);
        setCooldown(err.retryAfterSeconds);
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
      textareaRef.current?.focus();
    }
  };

  const handleCopy = async (content: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const clearChat = () => {
    abortRef.current?.abort();
    setMessages([WELCOME]);
    setError(null);
    setCooldown(0);
    setInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            Ask Dipendra AI Copilot
          </h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Chat with a free AI model about Dipendra (Dipen), his experience, skills, projects, or any general question.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#eef2ff] text-[#1f4eff] font-mono-meta text-[11px] font-semibold uppercase">
            Free Models · No API Key
          </span>
          <button
            type="button"
            onClick={clearChat}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#e2e2da] text-[11px] font-mono-meta font-semibold uppercase text-[#5a5a55] hover:border-[#111111] hover:text-[#111111] transition cursor-pointer"
          >
            Clear Chat
          </button>
        </div>
      </div>

      {/* Suggested prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={busy || cooldown > 0}
            onClick={() => send(s)}
            className="px-3.5 py-1.5 rounded-full bg-[#f6f6f2] border border-[#e2e2da] text-xs font-medium text-[#333330] hover:border-[#1f4eff] hover:text-[#1f4eff] transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat window */}
      <div className="rounded-2xl border border-[#e2e2da] bg-[#fafaf7] overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-[#e2e2da] bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-full bg-[#111111] text-white flex items-center justify-center font-display text-sm font-bold">
              D
            </span>
            <div>
              <div className="text-xs font-display font-bold text-[#111111]">Dipendra AI Copilot</div>
              <div className="text-[10px] font-mono-meta text-[#777770]">
                {busy
                  ? 'typing...'
                  : cooldown > 0
                    ? `cooldown ${cooldown}s`
                    : lastProvider
                      ? `last reply · ${lastProvider}`
                      : 'online · free tier'}
              </div>
            </div>
          </div>
          <span className="h-2 w-2 rounded-full bg-[#059669]" />
        </div>

        <div className="p-4 sm:p-5 h-[380px] sm:h-[440px] overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2.5`}
            >
              {msg.role === 'assistant' && (
                <span className="h-7 w-7 rounded-full bg-[#1f4eff] text-white flex items-center justify-center font-display text-xs font-bold shrink-0 mt-0.5">
                  AI
                </span>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-[#111111] text-white'
                    : 'bg-white border border-[#e2e2da] text-[#222220]'
                }`}
              >
                <FormattedText text={msg.content} />
                {msg.role === 'assistant' && idx > 0 && (
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.content, idx)}
                    className="mt-2 text-[10px] font-mono-meta uppercase text-[#888880] hover:text-[#1f4eff] transition cursor-pointer"
                  >
                    {copiedIdx === idx ? '✓ Copied' : 'Copy'}
                  </button>
                )}
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex justify-start gap-2.5">
              <span className="h-7 w-7 rounded-full bg-[#1f4eff] text-white flex items-center justify-center font-display text-xs font-bold shrink-0">
                AI
              </span>
              <div className="rounded-2xl px-4 py-3 bg-white border border-[#e2e2da] flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1f4eff] animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#1f4eff] animate-bounce [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#1f4eff] animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div className="px-4 py-2.5 bg-[#fff1ee] border-t border-[#ff3b1f]/30 text-xs text-[#c8230b] flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <div className="flex items-center gap-3">
              {cooldown > 0 && (
                <span className="font-mono-meta font-bold">Retry in {cooldown}s</span>
              )}
              {cooldown === 0 && messages.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
                    if (lastUser) void send(lastUser.content);
                  }}
                  className="font-mono-meta font-bold uppercase underline cursor-pointer"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        <div className="p-3 sm:p-4 bg-white border-t border-[#e2e2da] flex items-end gap-2">
          <textarea
            ref={textareaRef}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder="Lekhnus... (Enter = send, Shift+Enter = new line)"
            className="flex-grow resize-none rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="px-4 py-2.5 rounded-xl bg-[#ff3b1f] text-white text-xs font-mono-meta font-semibold uppercase cursor-pointer"
            >
              Stop
            </button>
          ) : (
            <button
              type="button"
              disabled={!input.trim() || cooldown > 0}
              onClick={() => void send()}
              className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Send
            </button>
          )}
        </div>
      </div>

      <p className="text-[11px] font-mono-meta text-[#888880]">
        Powered by free keyless AI models with automatic provider fallback (Free.ai / APIsFreeLLM / APIAIFree / Pollinations). Messages leave your browser only to generate the reply; please don&apos;t share private info. Free tiers may occasionally rate-limit requests.
      </p>
    </div>
  );
};
