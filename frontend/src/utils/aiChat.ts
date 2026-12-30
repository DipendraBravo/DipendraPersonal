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

function extractContent(data: any): string {
  const msg = data?.choices?.[0]?.message?.content;
  if (typeof msg === 'string') return msg.trim();
  if (Array.isArray(msg)) {
    return msg.map((p: any) => (typeof p === 'string' ? p : p?.text || '')).join('').trim();
  }
  if (typeof data?.choices?.[0]?.text === 'string') return data.choices[0].text.trim();
  return '';
}

async function callProvider(
  provider: Provider,
  messages: Array<{ role: string; content: string }>,
  signal?: AbortSignal
): Promise<ChatReply> {
  let response: Response;
  try {
    response = await fetch(provider.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        provider.kind === 'openai'
          ? {
              model: provider.model,
              messages,
              max_tokens: 700,
              temperature: 0.7,
            }
          : { model: provider.model, messages, stream: false }
      ),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new Error('Network error');
  }

  if (!response.ok) {
    const err = new Error(`HTTP ${response.status}`);
    (err as any).status = response.status;
    (err as any).retryAfter = Number(response.headers.get('Retry-After')) || 0;
    throw err;
  }

  const text =
    provider.kind === 'openai'
      ? extractContent(await response.json())
      : (await response.text()).trim();

  if (!text) throw new Error('Empty reply');
  return { text, provider: provider.name };
}

export async function sendChatMessage(
  history: ChatMessage[],
  signal?: AbortSignal
): Promise<ChatReply> {
  const messages = [
    { role: 'system', content: CHAT_SYSTEM_PROMPT },
    ...history.slice(-MAX_HISTORY).map((m) => ({ role: m.role, content: m.content })),
  ];

  let lastStatus = 0;
  let maxRetryAfter = 0;

  for (const provider of PROVIDERS) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      return await callProvider(provider, messages, signal);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err;
      const e = err as any;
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
