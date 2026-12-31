import React, { useEffect, useMemo, useState } from 'react';

/* ---------------- Line Diff Checker ---------------- */
interface DiffLine {
  type: 'same' | 'add' | 'remove';
  text: string;
}

function computeLineDiff(leftLines: string[], rightLines: string[]): DiffLine[] {
  const m = leftLines.length;
  const n = rightLines.length;
  if (m * n > 250000) {
    const out: DiffLine[] = [];
    const max = Math.max(m, n);
    for (let i = 0; i < max; i += 1) {
      if (leftLines[i] === rightLines[i]) out.push({ type: 'same', text: leftLines[i] ?? '' });
      else {
        if (i < m) out.push({ type: 'remove', text: leftLines[i] });
        if (i < n) out.push({ type: 'add', text: rightLines[i] });
      }
    }
    return out;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (leftLines[i] === rightLines[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (leftLines[i] === rightLines[j]) {
      result.push({ type: 'same', text: leftLines[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'remove', text: leftLines[i] });
      i += 1;
    } else {
      result.push({ type: 'add', text: rightLines[j] });
      j += 1;
    }
  }
  while (i < m) { result.push({ type: 'remove', text: leftLines[i] }); i += 1; }
  while (j < n) { result.push({ type: 'add', text: rightLines[j] }); j += 1; }
  return result;
}

export const DiffTool: React.FC = () => {
  const [left, setLeft] = useState('{\n  "service": "billing-api",\n  "replicas": 2,\n  "timeoutMs": 3000\n}');
  const [right, setRight] = useState('{\n  "service": "billing-api",\n  "replicas": 4,\n  "timeoutMs": 1500,\n  "retry": true\n}');
  const [normalizeJson, setNormalizeJson] = useState(false);

  const { diff, added, removed, error } = useMemo(() => {
    let a = left;
    let b = right;
    let err: string | null = null;
    if (normalizeJson) {
      try { a = JSON.stringify(JSON.parse(left), null, 2); } catch { err = 'Left side is not valid JSON.'; }
      try { b = JSON.stringify(JSON.parse(right), null, 2); } catch { err = err ? `${err} Right side is not valid JSON.` : 'Right side is not valid JSON.'; }
    }
    const lines = computeLineDiff(a.split('\n'), b.split('\n'));
    return {
      diff: lines,
      added: lines.filter((l) => l.type === 'add').length,
      removed: lines.filter((l) => l.type === 'remove').length,
      error: err,
    };
  }, [left, right, normalizeJson]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs font-mono-meta text-[#5a5a55] cursor-pointer">
          <input type="checkbox" checked={normalizeJson} onChange={(e) => setNormalizeJson(e.target.checked)} />
          Pretty-format JSON before comparing
        </label>
        <div className="flex items-center gap-3 text-xs font-mono-meta">
          <span className="text-[#059669] font-semibold">+{added} added</span>
          <span className="text-[#ff3b1f] font-semibold">-{removed} removed</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">Original (A)</label>
          <textarea
            rows={8}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3 text-xs sm:text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
          />
        </div>
        <div>
          <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">Modified (B)</label>
          <textarea
            rows={8}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3 text-xs sm:text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
          />
        </div>
      </div>

      {error && <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-2 text-xs text-[#c8230b]">{error}</div>}

      <div className="rounded-2xl border border-[#e2e2da] bg-[#fafaf7] overflow-hidden">
        <div className="px-4 py-2 border-b border-[#e2e2da] bg-white text-[10px] font-mono-meta font-semibold uppercase tracking-[0.08em] text-[#888880]">
          Unified Diff Output
        </div>
        <div className="max-h-72 overflow-y-auto font-mono-meta text-xs">
          {diff.map((line, i) => (
            <div
              key={i}
              className={`px-3 py-1 flex gap-3 whitespace-pre-wrap break-all ${
                line.type === 'add'
                  ? 'bg-[#e8f8f1] text-[#047857]'
                  : line.type === 'remove'
                    ? 'bg-[#fff1ee] text-[#c8230b]'
                    : 'text-[#333330]'
              }`}
            >
              <span className="select-none w-3 font-bold shrink-0">
                {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
              </span>
              <span>{line.text || ' '}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------- JWT Decoder ---------------- */
function base64UrlDecode(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkaXBlbmRyYSIsIm5hbWUiOiJEaXBlbmRyYSBUYW1hbmcgKERpcGVuKSIsInJvbGUiOiJMZWFkIE1vbml0b3JpbmcgRW5naW5lZXIiLCJpYXQiOjE3MzU1NTIwMDB9.demo_signature_not_verified';

export const JwtTool: React.FC = () => {
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => {
    const cleaned = token.trim();
    if (!cleaned) return { error: null as string | null, header: '', payload: '', signature: '', claims: [] as Array<{ k: string; v: string }> };
    const parts = cleaned.split('.');
    if (parts.length < 2 || parts.length > 3) {
      return { error: 'JWT must have 3 dot-separated parts (header.payload.signature).', header: '', payload: '', signature: '', claims: [] };
    }
    try {
      const headerObj = JSON.parse(base64UrlDecode(parts[0]));
      const payloadObj = JSON.parse(base64UrlDecode(parts[1]));
      const claims: Array<{ k: string; v: string }> = [];
      ['iat', 'nbf', 'exp'].forEach((k) => {
        if (typeof payloadObj[k] === 'number') {
          const dt = new Date(payloadObj[k] * 1000);
          const extra = k === 'exp' ? (dt.getTime() < Date.now() ? ' (EXPIRED)' : ' (Active)') : '';
          claims.push({ k, v: `${dt.toISOString().replace('T', ' ').slice(0, 19)} UTC${extra}` });
        }
      });
      return {
        error: null,
        header: JSON.stringify(headerObj, null, 2),
        payload: JSON.stringify(payloadObj, null, 2),
        signature: parts[2] || '(none)',
        claims,
      };
    } catch {
      return { error: 'Could not decode JWT. Check that header and payload are valid Base64URL JSON.', header: '', payload: '', signature: '', claims: [] };
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#f59e0b]/30 bg-[#fffbeb] px-4 py-2.5 text-xs text-[#92400e]">
        Decoded 100% locally in your browser. Never paste production secrets into online tools; this tool inspects claims without verifying signatures.
      </div>
      <div>
        <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">JWT Token</label>
        <textarea
          rows={4}
          value={token}
          onChange={(e) => setToken(e.target.value)}
          spellCheck={false}
          className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3 text-xs sm:text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none break-all"
        />
      </div>
      {decoded.error ? (
        <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-2.5 text-xs text-[#c8230b]">{decoded.error}</div>
      ) : (
        <div className="space-y-3">
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#e2e2da] bg-white p-4">
              <div className="text-[10px] font-mono-meta font-semibold uppercase text-[#ff3b1f] mb-2">Header</div>
              <pre className="text-xs font-mono-meta text-[#111111] overflow-x-auto">{decoded.header}</pre>
            </div>
            <div className="rounded-2xl border border-[#e2e2da] bg-white p-4">
              <div className="text-[10px] font-mono-meta font-semibold uppercase text-[#1f4eff] mb-2">Payload</div>
              <pre className="text-xs font-mono-meta text-[#111111] overflow-x-auto">{decoded.payload}</pre>
            </div>
          </div>
          {decoded.claims.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {decoded.claims.map((c) => (
                <span key={c.k} className="px-3 py-1 rounded-full border border-[#e2e2da] bg-[#f6f6f2] text-xs font-mono-meta text-[#111111]">
                  <strong>{c.k}:</strong> {c.v}
                </span>
              ))}
            </div>
          )}
          <div className="rounded-xl border border-[#e2e2da] bg-[#f6f6f2] px-4 py-2.5 text-xs font-mono-meta text-[#5a5a55] break-all">
            <strong className="text-[#111111]">Signature:</strong> {decoded.signature}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- Regex Tester ---------------- */
const REGEX_PRESETS = [
  { label: 'Email', pattern: '[\\w.-]+@[\\w.-]+\\.\\w{2,}' },
  { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b' },
  { label: 'URL', pattern: 'https?://[^\\s]+' },
  { label: 'ISO Date', pattern: '\\d{4}-\\d{2}-\\d{2}' },
];

export const RegexTool: React.FC = () => {
  const [pattern, setPattern] = useState('[\\w.-]+@[\\w.-]+\\.\\w{2,}');
  const [flags, setFlags] = useState('gi');
  const [sample, setSample] = useState('Contact dipendraistamang@gmail.com or alerts@example.org on 2026-12-30 from 10.0.1.24.');

  const { matches, error } = useMemo(() => {
    if (!pattern) return { matches: [] as Array<{ text: string; index: number }>, error: null as string | null };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const list: Array<{ text: string; index: number }> = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(sample)) !== null && guard < 100) {
        list.push({ text: m[0], index: m.index });
        if (m[0] === '') re.lastIndex += 1;
        guard += 1;
      }
      return { matches: list, error: null };
    } catch (err: any) {
      return { matches: [], error: err?.message || 'Invalid regular expression.' };
    }
  }, [pattern, flags, sample]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {REGEX_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setPattern(p.pattern)}
            className="px-3 py-1 rounded-full text-xs font-mono-meta font-semibold border border-[#e2e2da] bg-white text-[#5a5a55] hover:border-[#1f4eff] hover:text-[#1f4eff] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-[1fr_110px] gap-3">
        <div>
          <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">Pattern</label>
          <input
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">Flags</label>
          <input
            value={flags}
            onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">Test String</label>
        <textarea
          rows={5}
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          spellCheck={false}
          className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3 text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none"
        />
      </div>
      {error ? (
        <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-2.5 text-xs text-[#c8230b]">{error}</div>
      ) : (
        <div className="rounded-2xl border border-[#e2e2da] bg-white p-4 space-y-2">
          <div className="text-xs font-mono-meta font-semibold uppercase text-[#059669]">
            {matches.length} match{matches.length === 1 ? '' : 'es'} found
          </div>
          {matches.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {matches.map((m, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded-lg bg-[#eef2ff] border border-[#c8d3ff] text-xs font-mono-meta text-[#1f4eff]">
                  {m.text} <span className="text-[#888880]">@{m.index}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ---------------- Cron Explainer ---------------- */
function matchesCronField(field: string, value: number, min: number, max: number): boolean {
  return field.split(',').some((rawPart) => {
    const part = rawPart.trim();
    if (!part) return false;
    const [rangePart, stepStr] = part.split('/');
    const step = stepStr ? Math.max(1, Number(stepStr)) : 1;
    let start = min;
    let end = max;
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const [a, b] = rangePart.split('-').map(Number);
        start = a;
        end = b;
      } else {
        const n = Number(rangePart);
        if (!Number.isFinite(n)) return false;
        if (!stepStr) return n === value;
        start = n;
        end = max;
      }
    }
    if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
    return value >= start && value <= end && (value - start) % step === 0;
  });
}

function describeCron(expr: string): { summary: string; nextRuns: string[]; error: string | null } {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) {
    return { summary: '', nextRuns: [], error: 'Standard cron needs 5 fields: minute hour day-of-month month day-of-week.' };
  }
  const [minF, hourF, domF, monF, dowF] = parts;
  const fieldValid = /^[\d*,/-]+$/;
  if (!parts.every((p) => fieldValid.test(p))) {
    return { summary: '', nextRuns: [], error: 'Invalid characters in cron expression. Use digits, *, commas, hyphens, or /.' };
  }

  const humanMin = minF === '*' ? 'every minute' : minF.startsWith('*/') ? `every ${minF.slice(2)} minutes` : `at minute ${minF}`;
  const humanHour = hourF === '*' ? 'of every hour' : hourF.startsWith('*/') ? `every ${hourF.slice(2)} hours` : `past hour ${hourF}`;
  const humanDom = domF === '*' ? '' : `, on day ${domF} of the month`;
  const humanMon = monF === '*' ? '' : `, in month ${monF}`;
  const humanDow = dowF === '*' ? '' : `, on weekday ${dowF} (0=Sun..6=Sat)`;
  const summary = `Runs ${humanMin} ${humanHour}${humanDom}${humanMon}${humanDow}.`;

  const nextRuns: string[] = [];
  const cursor = new Date();
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);
  const limit = 60 * 24 * 60;
  for (let i = 0; i < limit && nextRuns.length < 5; i += 1) {
    if (
      matchesCronField(minF, cursor.getMinutes(), 0, 59) &&
      matchesCronField(hourF, cursor.getHours(), 0, 23) &&
      matchesCronField(domF, cursor.getDate(), 1, 31) &&
      matchesCronField(monF, cursor.getMonth() + 1, 1, 12) &&
      matchesCronField(dowF, cursor.getDay(), 0, 6)
    ) {
      nextRuns.push(cursor.toLocaleString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }));
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return { summary, nextRuns, error: null };
}

const CRON_PRESETS = [
  { label: 'Every 5 min', expr: '*/5 * * * *' },
  { label: 'Hourly', expr: '0 * * * *' },
  { label: 'Daily 9:00 AM', expr: '0 9 * * *' },
  { label: 'Weekdays 6 PM', expr: '0 18 * * 1-5' },
  { label: 'Monthly 1st', expr: '0 0 1 * *' },
];

export const CronTool: React.FC = () => {
  const [expr, setExpr] = useState('*/15 9-18 * * 1-5');
  const result = useMemo(() => describeCron(expr), [expr]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CRON_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setExpr(p.expr)}
            className="px-3 py-1 rounded-full text-xs font-mono-meta font-semibold border border-[#e2e2da] bg-white text-[#5a5a55] hover:border-[#1f4eff] hover:text-[#1f4eff] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>
      <div>
        <label className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
          Cron Expression (min hour dom month dow)
        </label>
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          spellCheck={false}
          className="w-full max-w-md rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-4 py-3 text-lg font-mono-meta font-semibold text-[#111111] focus:border-[#1f4eff] focus:outline-none"
        />
      </div>
      {result.error ? (
        <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-2.5 text-xs text-[#c8230b]">{result.error}</div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-2xl border border-[#1f4eff]/25 bg-[#eef2ff] p-4">
            <div className="text-[10px] font-mono-meta font-semibold uppercase text-[#1f4eff] mb-1">Explanation</div>
            <div className="font-display text-lg font-bold text-[#111111]">{result.summary}</div>
          </div>
          <div className="rounded-2xl border border-[#e2e2da] bg-white p-4 space-y-1.5">
            <div className="text-[10px] font-mono-meta font-semibold uppercase text-[#888880]">Next 5 Scheduled Runs (local time)</div>
            {result.nextRuns.length ? (
              <ul className="space-y-1 text-sm font-mono-meta text-[#111111]">
                {result.nextRuns.map((run) => (
                  <li key={run}>→ {run}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#888880]">No run found within the next 60 days.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- JSON <-> YAML ---------------- */
function yamlKey(key: string): string {
  return /^[A-Za-z0-9_.-]+$/.test(key) ? key : JSON.stringify(key);
}

function yamlScalar(value: string): string {
  if (value === '') return "''";
  if (
    /^(true|false|null|~|-?\d+(\.\d+)?([eE][+-]?\d+)?)$/i.test(value) ||
    /^[\s]|[\s]$/.test(value) ||
    /[:#\n\r\t{}[\],&*!|>'"%@`]/.test(value)
  ) {
    return JSON.stringify(value);
  }
  return value;
}

function jsonToYaml(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return yamlScalar(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value
      .map((item) => {
        if (item !== null && typeof item === 'object') {
          const block = jsonToYaml(item, indent + 1);
          if (block === '{}' || block === '[]') return `${pad}- ${block}`;
          const lines = block.split('\n');
          const first = lines[0].slice((indent + 1) * 2);
          return [`${pad}- ${first}`, ...lines.slice(1)].join('\n');
        }
        return `${pad}- ${jsonToYaml(item, 0)}`;
      })
      .join('\n');
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return '{}';
    return entries
      .map(([k, v]) => {
        const key = yamlKey(k);
        if (v !== null && typeof v === 'object') {
          const empty = Array.isArray(v) ? v.length === 0 : Object.keys(v as object).length === 0;
          if (empty) return `${pad}${key}: ${Array.isArray(v) ? '[]' : '{}'}`;
          return `${pad}${key}:\n${jsonToYaml(v, indent + 1)}`;
        }
        return `${pad}${key}: ${jsonToYaml(v, 0)}`;
      })
      .join('\n');
  }
  return String(value);
}

function parseYamlScalar(raw: string): unknown {
  const v = raw.trim();
  if (v === '') return null;
  if (v === '[]') return [];
  if (v === '{}') return {};
  if (v === 'null' || v === '~') return null;
  if (v === 'true') return true;
  if (v === 'false') return false;
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    if (v.startsWith('"')) {
      try { return JSON.parse(v); } catch { return v.slice(1, -1); }
    }
    return v.slice(1, -1).replace(/''/g, "'");
  }
  if ((v.startsWith('[') && v.endsWith(']')) || (v.startsWith('{') && v.endsWith('}'))) {
    try { return JSON.parse(v); } catch { return v; }
  }
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(v)) return Number(v);
  return v;
}

function stripYamlComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle && line[i - 1] !== '\\') inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i).trimEnd();
    }
  }
  return line;
}

function yamlToJson(text: string): unknown {
  const rawLines = text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => stripYamlComment(line))
    .filter((line) => line.trim() !== '' && !/^\s*(---|\.\.\.)\s*$/.test(line));

  if (!rawLines.length) return {};

  const lines = rawLines.map((line) => {
    const match = line.match(/^(\s*)(.*)$/);
    const indentStr = match ? match[1].replace(/\t/g, '  ') : '';
    return { indent: indentStr.length, text: (match ? match[2] : line).trim() };
  });

  const parseBlock = (start: number, indent: number): { value: unknown; next: number } => {
    if (start >= lines.length) return { value: null, next: start };
    if (lines[start].text.startsWith('- ') || lines[start].text === '-') {
      const arr: unknown[] = [];
      let i = start;
      while (i < lines.length && lines[i].indent === indent && (lines[i].text.startsWith('- ') || lines[i].text === '-')) {
        const content = lines[i].text === '-' ? '' : lines[i].text.slice(2).trim();
        i += 1;
        if (!content) {
          if (i < lines.length && lines[i].indent > indent) {
            const nested = parseBlock(i, lines[i].indent);
            arr.push(nested.value);
            i = nested.next;
          } else arr.push(null);
        } else if (/^[^:]+:(\s|$)/.test(content) && !/^["'].*["']$/.test(content)) {
          const obj: Record<string, unknown> = {};
          const colonIdx = content.indexOf(':');
          const key = content.slice(0, colonIdx).trim().replace(/^["']|["']$/g, '');
          const rest = content.slice(colonIdx + 1).trim();
          obj[key] = rest ? parseYamlScalar(rest) : null;
          if (!rest && i < lines.length && lines[i].indent > indent + 1) {
            const nested = parseBlock(i, lines[i].indent);
            obj[key] = nested.value;
            i = nested.next;
          }
          while (i < lines.length && lines[i].indent > indent && !lines[i].text.startsWith('- ')) {
            const l = lines[i];
            const cIdx = l.text.indexOf(':');
            if (cIdx <= 0) break;
            const k = l.text.slice(0, cIdx).trim().replace(/^["']|["']$/g, '');
            const r = l.text.slice(cIdx + 1).trim();
            i += 1;
            if (!r) {
              if (i < lines.length && lines[i].indent > l.indent) {
                const nested = parseBlock(i, lines[i].indent);
                obj[k] = nested.value;
                i = nested.next;
              } else obj[k] = null;
            } else obj[k] = parseYamlScalar(r);
          }
          arr.push(obj);
        } else {
          arr.push(parseYamlScalar(content));
        }
      }
      return { value: arr, next: i };
    }

    const obj: Record<string, unknown> = {};
    let i = start;
    while (i < lines.length && lines[i].indent === indent && !lines[i].text.startsWith('- ')) {
      const line = lines[i];
      const colonIdx = line.text.indexOf(':');
      if (colonIdx <= 0) {
        throw new Error(`Invalid YAML line: "${line.text}" (expected "key: value").`);
      }
      const key = line.text.slice(0, colonIdx).trim().replace(/^["']|["']$/g, '');
      const rest = line.text.slice(colonIdx + 1).trim();
      i += 1;
      if (!rest) {
        if (i < lines.length && lines[i].indent > indent) {
          const nested = parseBlock(i, lines[i].indent);
          obj[key] = nested.value;
          i = nested.next;
        } else if (i < lines.length && lines[i].indent === indent && lines[i].text.startsWith('- ')) {
          const nested = parseBlock(i, indent);
          obj[key] = nested.value;
          i = nested.next;
        } else {
          obj[key] = null;
        }
      } else {
        obj[key] = parseYamlScalar(rest);
      }
    }
    return { value: obj, next: i };
  };

  const parsed = parseBlock(0, lines[0].indent);
  return parsed.value;
}

const SAMPLE_YAML =
  'service: billing-api\nreplicas: 3\nfeatures:\n  monitoring: true\n  retries: 5\ntags:\n  - java\n  - sre\n';

function JYCopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase bg-white border border-[#e2e2da] text-[#111111] hover:border-[#1f4eff] hover:text-[#1f4eff] transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {copied ? '✓ Copied' : 'Copy result'}
    </button>
  );
}

export const JsonYamlTool: React.FC = () => {
  const [mode, setMode] = useState<'json2yaml' | 'yaml2json'>('yaml2json');
  const [input, setInput] = useState(SAMPLE_YAML);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (mode === 'json2yaml') {
        const parsed = JSON.parse(input);
        setOutput(`${jsonToYaml(parsed)}\n`);
      } else {
        const parsed = yamlToJson(input);
        setOutput(`${JSON.stringify(parsed, null, 2)}\n`);
      }
      setError(null);
    } catch (err: any) {
      setOutput('');
      setError(err?.message || 'Conversion failed. Check your input syntax.');
    }
  }, [mode, input]);

  const switchMode = (next: 'json2yaml' | 'yaml2json') => {
    setMode(next);
    if (output) setInput(output.trim());
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['yaml2json', 'json2yaml'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              mode === m
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111]'
            }`}
          >
            {m === 'yaml2json' ? 'YAML → JSON' : 'JSON → YAML'}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="jy-in" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            {mode === 'yaml2json' ? 'YAML input' : 'JSON input'}
          </label>
          <textarea
            id="jy-in"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3.5 text-xs sm:text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
          />
        </div>
        <div>
          <label htmlFor="jy-out" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Result
          </label>
          <textarea
            id="jy-out"
            rows={12}
            readOnly
            value={error ? '' : output}
            spellCheck={false}
            className="w-full rounded-xl border border-[#e2e2da] bg-[#f6f6f2] p-3.5 text-xs sm:text-sm font-mono-meta text-[#111111] focus:outline-none resize-y"
          />
        </div>
      </div>
      {error && (
        <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-2.5 text-xs text-[#c8230b]">{error}</div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <JYCopyBtn text={error ? '' : output} />
        <span className="text-[11px] font-mono-meta text-[#888880]">
          Supports standard YAML mappings, lists and scalars. Complex anchors/aliases are not supported.
        </span>
      </div>
    </div>
  );
};
