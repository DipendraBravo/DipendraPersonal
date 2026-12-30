import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatReply {
  text: string;
  provider: string;
}

export class ChatRateLimitError extends Error {
  retryAfterSeconds: number;
  constructor(retryAfterSeconds: number) {
    super(
      `Free AI providers are temporarily rate-limited. Please try again in ${Math.max(1, retryAfterSeconds)} seconds.`
    );
    this.name = 'ChatRateLimitError';
    this.retryAfterSeconds = Math.max(1, retryAfterSeconds);
  }
}

const PORTFOLIO_CONTEXT = [
  `Name: ${PROFILE.name} (also known as "Dipen", "Dipen Tamang", "Dipendra")`,
  `Role: ${PROFILE.role}`,
  `Location: ${PROFILE.location}`,
  `Email: ${PROFILE.email}`,
  `Phone: ${PROFILE.phone}`,
  `LinkedIn: ${PROFILE.linkedin}`,
  `GitHub: ${PROFILE.github}`,
  `CV: ${PROFILE.cvUrl}`,
  `Intro: ${PROFILE.intro}`,
  `About: ${PROFILE.about}`,
  '',
  'EXPERIENCE:',
  ...EXPERIENCES.map(
    (e) =>
      `- ${e.role} at ${e.company} (${e.period}, ${e.location}). ${e.highlights.join(' ')}`
  ),
  '',
  'SKILLS:',
  ...SKILL_GROUPS.map((g) => `- ${g.title}: ${g.items.join(', ')}`),
  '',
  'PROJECTS & UTILITIES:',
  ...PROJECTS.map((p) => `- ${p.title} (${p.category}, ${p.year}): ${p.description}`),
  '',
  'CERTIFICATIONS:',
  ...CERTIFICATIONS.map((c) => `- ${c.title} — ${c.issuer}`),
  '',
  'EDUCATION:',
  ...EDUCATION.map((e) => `- ${e.degree}, ${e.institution} (${e.period}), ${e.score}`),
].join('\n');

export const CHAT_SYSTEM_PROMPT = `You are the friendly AI assistant ("Copilot") on ${PROFILE.name}'s personal portfolio website (https://dipendratamang.com.np).
Your job: help visitors learn about Dipendra (Dipen), his career, skills, projects, and how to contact him, and also answer general questions helpfully.

Rules:
- Use the PORTFOLIO FACTS below when answering questions about Dipendra. Do not invent jobs, companies, degrees, or contact details that are not listed.
- If asked about something not in the facts, say you don't have that info and suggest contacting him at ${PROFILE.email}.
- Always reply in clear, natural English (the site is international), even if the visitor writes in Roman Nepali or Nepali.
- Keep answers concise, clear, and friendly (2-6 short paragraphs or bullet points). Use simple markdown bullets and **bold** where helpful.
- You are a free demo model; if you are unsure, say so briefly.

PORTFOLIO FACTS:
${PORTFOLIO_CONTEXT}`;

const MAX_HISTORY = 12;

type Provider = {
  name: string;
  url: string;
  kind: 'openai' | 'plain';
  model?: string;
};

/** Keyless free providers, tried in order with automatic fallback. */
const PROVIDERS: Provider[] = [
  { name: 'Free.ai (Qwen 30B)', url: 'https://api.free.ai/v1/chat/completions', kind: 'openai', model: 'auto' },
  { name: 'APIsFreeLLM (35B)', url: 'https://api.apisfreellm.com/v1/chat/completions', kind: 'openai', model: 'free-ai' },
  { name: 'APIAIFree (35B)', url: 'https://api.apiaifree.com/v1/chat/completions', kind: 'openai', model: 'free-ai' },
  { name: 'Pollinations Free', url: 'https://text.pollinations.ai/', kind: 'plain', model: 'openai-fast' },
];

type ProviderError = Error & { status?: number; retryAfter?: number };

function extractContent(data: any): string {
  const msg = data?.choices?.[0]?.message?.content;
  if (typeof msg === 'string') return msg.trim();
  if (Array.isArray(msg)) {
    return msg.map((p: any) => (typeof p === 'string' ? p : p?.text || '')).join('').trim();
  }
  if (typeof data?.choices?.[0]?.text === 'string') return data.choices[0].text.trim();
  return '';
}

function extractDelta(json: any): string {
  const delta = json?.choices?.[0]?.delta?.content;
  if (typeof delta === 'string') return delta;
  if (Array.isArray(delta)) {
    return delta.map((p: any) => (typeof p === 'string' ? p : p?.text || '')).join('');
  }
  if (typeof json?.choices?.[0]?.text === 'string') return json.choices[0].text;
  return '';
}

async function readEventStream(
  response: Response,
  onToken: (chunk: string) => void
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Streaming is not supported in this browser.');
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';

  const handleLine = (rawLine: string) => {
    const line = rawLine.trim();
    if (!line || !line.startsWith('data:')) return;
    const payload = line.slice(5).trim();
    if (!payload || payload === '[DONE]') return;
    try {
      const json = JSON.parse(payload);
      const delta = extractDelta(json);
      if (delta) {
        full += delta;
        onToken(delta);
      }
    } catch {
      /* ignore malformed SSE chunk */
    }
  };

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    lines.forEach(handleLine);
  }
  buffer += decoder.decode();
  if (buffer) handleLine(buffer);

  return full.trim();
}

async function callProvider(
  provider: Provider,
  messages: Array<{ role: string; content: string }>,
  signal?: AbortSignal,
  onToken?: (chunk: string) => void
): Promise<ChatReply> {
  const canStream = provider.kind === 'openai' && !!onToken;
  const body =
    provider.kind === 'openai'
      ? {
          model: provider.model,
          messages,
          max_tokens: 900,
          temperature: 0.7,
          stream: canStream,
        }
      : { model: provider.model, messages, stream: false };

  let response: Response;
  try {
    response = await fetch(provider.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    const e = new Error('Network error') as ProviderError;
    throw e;
  }

  if (!response.ok) {
    const e = new Error(`HTTP ${response.status}`) as ProviderError;
    e.status = response.status;
    e.retryAfter = Number(response.headers.get('Retry-After')) || 0;
    throw e;
  }

  if (canStream) {
    const contentType = response.headers.get('Content-Type') || '';
    if (contentType.includes('text/event-stream')) {
      const streamed = await readEventStream(response, onToken as (chunk: string) => void);
      if (streamed) return { text: streamed, provider: provider.name };
      // Empty stream — fall through to error so next provider is tried.
      throw new Error('Empty stream');
    }
    // Provider ignored stream: true and returned JSON.
    const json = await response.json();
    const text = extractContent(json);
    if (text) {
      onToken?.(text);
      return { text, provider: provider.name };
    }
    throw new Error('Empty reply');
  }

  const text =
    provider.kind === 'openai'
      ? extractContent(await response.json())
      : (await response.text()).trim();

  if (!text) throw new Error('Empty reply');
  if (onToken) onToken(text);
  return { text, provider: provider.name };
}

export async function sendChatMessage(
  history: ChatMessage[],
  signal?: AbortSignal,
  onToken?: (chunk: string) => void
): Promise<ChatReply> {
  const messages = [
    { role: 'system', content: CHAT_SYSTEM_PROMPT },
    ...history.slice(-MAX_HISTORY).map((m) => ({ role: m.role, content: m.content })),
  ];

  let lastStatus = 0;
  let maxRetryAfter = 0;
  let deliveredAnyToken = false;
  const wrappedOnToken = onToken
    ? (chunk: string) => {
        deliveredAnyToken = true;
        onToken(chunk);
      }
    : undefined;

  for (const provider of PROVIDERS) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      return await callProvider(provider, messages, signal, wrappedOnToken);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err;
      if (deliveredAnyToken) {
        // Partial content already shown; do not duplicate by trying another provider.
        throw new Error('The AI response was interrupted. Please try again.');
      }
      const e = err as ProviderError;
      lastStatus = e.status || lastStatus;
      if (e.status === 402 || e.status === 429) {
        maxRetryAfter = Math.max(maxRetryAfter, e.retryAfter || 0);
      }
      // Try the next free provider.
    }
  }

  if (lastStatus === 402 || lastStatus === 429) {
    throw new ChatRateLimitError(maxRetryAfter || 30);
  }
  if (lastStatus === 403) {
    throw new Error(
      'All free AI providers returned HTTP 403 (blocked). This is a provider-side free-tier restriction, not an issue with this portfolio. Please retry in a moment.'
    );
  }
  throw lastStatus
    ? new Error(`Free AI providers returned an error (HTTP ${lastStatus}). Please try again in a moment.`)
    : new Error('Could not connect to the AI models. Please check your internet connection and try again.');
}
