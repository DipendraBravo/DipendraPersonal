import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChatMessage, ChatRateLimitError, ChatReply, sendChatMessage } from '../../utils/aiChat';

interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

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

const STORAGE_KEY = 'dipendra_ai_chat_sessions_v1';

function newSession(): ChatSession {
  const now = Date.now();
  return {
    id: `chat-${now}-${Math.random().toString(36).slice(2, 8)}`,
    title: 'New chat',
    createdAt: now,
    updatedAt: now,
    messages: [WELCOME],
  };
}

function loadSessions(): ChatSession[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [newSession()];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [newSession()];
    const valid = parsed.filter(
      (s: any) =>
        s &&
        typeof s.id === 'string' &&
        Array.isArray(s.messages) &&
        s.messages.every((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    ) as ChatSession[];
    if (!valid.length) return [newSession()];
    return valid.map((s) => ({
      ...s,
      title: typeof s.title === 'string' && s.title ? s.title : 'New chat',
      createdAt: typeof s.createdAt === 'number' ? s.createdAt : Date.now(),
      updatedAt: typeof s.updatedAt === 'number' ? s.updatedAt : Date.now(),
    }));
  } catch {
    return [newSession()];
  }
}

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialSessions = useMemo(() => loadSessions(), []);
  const [sessions, setSessions] = useState<ChatSession[]>(initialSessions);
  const [activeId, setActiveId] = useState<string>(initialSessions[0].id);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [lastProvider, setLastProvider] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<any>(null);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeId) || sessions[0],
    [sessions, activeId]
  );
  const messages = activeSession.messages;

  // Persist sessions to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 30)));
    } catch {
      /* storage unavailable or full */
    }
  }, [sessions]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy, error]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      try {
        recognitionRef.current?.stop();
      } catch {
        /* ignore */
      }
    },
    []
  );

  const patchSession = (id: string, updater: (s: ChatSession) => ChatSession) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? updater(s) : s)));
  };

  const send = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    const sessionId = activeSession.id;
    if (!text || busy || cooldown > 0) return;

    const history: ChatMessage[] = [...messages, { role: 'user', content: text }];
    const now = Date.now();
    patchSession(sessionId, (s) => ({
      ...s,
      title: s.messages.length <= 1 ? text.slice(0, 42) + (text.length > 42 ? '…' : '') : s.title,
      updatedAt: now,
      messages: history,
    }));
    setInput('');
    setError(null);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let streamedStarted = false;

    try {
      const reply: ChatReply = await sendChatMessage(history, controller.signal, (chunk) => {
        if (!streamedStarted) {
          streamedStarted = true;
          patchSession(sessionId, (s) => ({
            ...s,
            updatedAt: Date.now(),
            messages: [...history, { role: 'assistant', content: chunk }],
          }));
        } else {
          patchSession(sessionId, (s) => {
            const copy = [...s.messages];
            const last = copy[copy.length - 1];
            if (last && last.role === 'assistant') {
              copy[copy.length - 1] = { ...last, content: last.content + chunk };
            }
            return { ...s, updatedAt: Date.now(), messages: copy };
          });
        }
      });

      setLastProvider(reply.provider);
      if (!streamedStarted) {
        patchSession(sessionId, (s) => ({
          ...s,
          updatedAt: Date.now(),
          messages: [...history, { role: 'assistant', content: reply.text }],
        }));
      } else {
        // Ensure final text exactly matches assembled reply (trims whitespace).
        patchSession(sessionId, (s) => {
          const copy = [...s.messages];
          const last = copy[copy.length - 1];
          if (last && last.role === 'assistant') {
            copy[copy.length - 1] = { ...last, content: reply.text };
          }
          return { ...s, updatedAt: Date.now(), messages: copy };
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        patchSession(sessionId, (s) => {
          const copy = [...s.messages];
          const last = copy[copy.length - 1];
          if (last && last.role === 'assistant' && last.content && streamedStarted) {
            copy[copy.length - 1] = { ...last, content: `${last.content} …(stopped)` };
          } else {
            copy.push({ role: 'assistant', content: '*Response stopped.*' });
          }
          return { ...s, updatedAt: Date.now(), messages: copy };
        });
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
    const sessionId = activeSession.id;
    patchSession(sessionId, (s) => ({
      ...s,
      title: 'New chat',
      updatedAt: Date.now(),
      messages: [WELCOME],
    }));
    setError(null);
    setCooldown(0);
    setInput('');
  };

  const startNewSession = () => {
    abortRef.current?.abort();
    const session = newSession();
    setSessions((prev) => [session, ...prev].slice(0, 30));
    setActiveId(session.id);
    setError(null);
    setInput('');
    setLastProvider(null);
  };

  const deleteSession = (id: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (!remaining.length) {
        const fresh = newSession();
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(remaining[0].id);
      return remaining;
    });
  };

  const exportChat = () => {
    const header = `# ${activeSession.title}\n\n_Dipendra Tamang (Dipen) AI Copilot chat export_\n\n`;
    const body = messages
      .map((m) => `**${m.role === 'user' ? 'You' : 'AI Copilot'}:**\n\n${m.content}`)
      .join('\n\n---\n\n');
    const blob = new Blob([header + body], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeSession.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'chat'}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const toggleVoice = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        /* ignore */
      }
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setError('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    try {
      const recognition = new SR();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
      setError(null);
    } catch {
      setListening(false);
      setError('Could not start voice input. Please type your message instead.');
    }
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
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#eef2ff] text-[#1f4eff] font-mono-meta text-[11px] font-semibold uppercase">
            Free Models · No API Key
          </span>
          <button
            type="button"
            onClick={exportChat}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#e2e2da] text-[11px] font-mono-meta font-semibold uppercase text-[#5a5a55] hover:border-[#111111] hover:text-[#111111] transition cursor-pointer"
          >
            Export
          </button>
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
      {messages.length <= 1 && (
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
      )}

      {/* Chat app: sessions sidebar + conversation */}
      <div className="rounded-2xl border border-[#e2e2da] bg-[#fafaf7] overflow-hidden grid md:grid-cols-[220px_1fr]">
        {/* Sessions sidebar */}
        <aside className="border-b md:border-b-0 md:border-r border-[#e2e2da] bg-white p-3 space-y-2 md:max-h-[560px] md:overflow-y-auto">
          <button
            type="button"
            onClick={startNewSession}
            className="w-full px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-mono-meta font-semibold uppercase hover:bg-[#1f4eff] transition cursor-pointer"
          >
            + New Chat
          </button>
          <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.08em] text-[#888880] px-1 pt-1">
            Recent chats
          </div>
          <div className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
            {sessions.map((s) => {
              const active = s.id === activeSession.id;
              return (
                <div
                  key={s.id}
                  className={`group flex items-center gap-1 rounded-xl border px-2.5 py-2 min-w-[150px] md:min-w-0 ${
                    active
                      ? 'bg-[#eef2ff] border-[#1f4eff]/40'
                      : 'bg-white border-transparent hover:border-[#e2e2da]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(s.id);
                      setError(null);
                    }}
                    title={s.title}
                    className={`flex-grow text-left text-xs font-medium truncate cursor-pointer ${
                      active ? 'text-[#1f4eff]' : 'text-[#333330]'
                    }`}
                  >
                    {s.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete chat ${s.title}`}
                    onClick={() => deleteSession(s.id)}
                    className="shrink-0 h-5 w-5 rounded-full text-[11px] leading-none text-[#a0a099] hover:bg-[#fff1ee] hover:text-[#ff3b1f] cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Conversation pane */}
        <div className="flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-[#e2e2da] bg-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-8 w-8 rounded-full bg-[#111111] text-white flex items-center justify-center font-display text-sm font-bold shrink-0">
                D
              </span>
              <div className="min-w-0">
                <div className="text-xs font-display font-bold text-[#111111] truncate">
                  Dipendra AI Copilot
                </div>
                <div className="text-[10px] font-mono-meta text-[#777770] truncate">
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
            <span className="h-2 w-2 rounded-full bg-[#059669] shrink-0" />
          </div>

          <div className="p-4 sm:p-5 h-[360px] sm:h-[420px] overflow-y-auto space-y-4">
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
            <button
              type="button"
              onClick={toggleVoice}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              title={listening ? 'Stop voice input' : 'Speak your question (Chrome/Edge)'}
              className={`h-11 w-11 shrink-0 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                listening
                  ? 'bg-[#ff3b1f] text-white border-[#ff3b1f] animate-pulse'
                  : 'bg-[#fafaf7] text-[#5a5a55] border-[#d6d6ce] hover:border-[#1f4eff] hover:text-[#1f4eff]'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
                <rect x="9" y="3" width="6" height="11" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
              </svg>
            </button>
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
              placeholder={listening ? 'Listening… speak now' : 'Type your message… (Enter = send, Shift+Enter = new line)'}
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
      </div>

      <p className="text-[11px] font-mono-meta text-[#888880]">
        Powered by free keyless AI models with automatic provider fallback (Free.ai / APIsFreeLLM / APIAIFree / Pollinations). Chats are saved only in this browser&apos;s local storage; messages leave your browser only to generate the reply. Free tiers may occasionally rate-limit requests.
      </p>
    </div>
  );
};
