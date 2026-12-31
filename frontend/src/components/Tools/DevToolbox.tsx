import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CronTool, DiffTool, JsonYamlTool, JwtTool, RegexTool } from './DevProTools';

type SubTool =
  | 'json'
  | 'base64'
  | 'password'
  | 'hash'
  | 'counter'
  | 'units'
  | 'case'
  | 'diff'
  | 'jwt'
  | 'regex'
  | 'cron'
  | 'jsonyaml';

const SUB_TOOLS: Array<{ id: SubTool; label: string }> = [
  { id: 'json', label: 'JSON' },
  { id: 'base64', label: 'Base64' },
  { id: 'password', label: 'Password' },
  { id: 'hash', label: 'Hash' },
  { id: 'counter', label: 'Word Counter' },
  { id: 'units', label: 'Unit Converter' },
  { id: 'case', label: 'Case Converter' },
  { id: 'diff', label: 'Diff Checker' },
  { id: 'jwt', label: 'JWT Decoder' },
  { id: 'regex', label: 'Regex Tester' },
  { id: 'cron', label: 'Cron Explainer' },
  { id: 'jsonyaml', label: 'JSON ↔ YAML' },
];

function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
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
      {copied ? '✓ Copied' : label}
    </button>
  );
}

/* ---------------- JSON ---------------- */
const JsonTool: React.FC = () => {
  const [input, setInput] = useState('{\n  "name": "Dipendra Tamang",\n  "alias": "Dipen",\n  "role": "Lead Monitoring Engineer"\n}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const process = (mode: 'format' | 'minify') => {
    if (!input.trim()) {
      setOutput('');
      setError('Paste some JSON first.');
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, mode === 'format' ? 2 : 0));
      setError(null);
    } catch (err: any) {
      setOutput('');
      setError(err?.message || 'Invalid JSON.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="json-in" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Input JSON
          </label>
          <textarea
            id="json-in"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3.5 text-xs sm:text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
          />
        </div>
        <div>
          <label htmlFor="json-out" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Result
          </label>
          <textarea
            id="json-out"
            rows={12}
            readOnly
            value={output}
            spellCheck={false}
            placeholder="Formatted JSON appears here..."
            className="w-full rounded-xl border border-[#e2e2da] bg-[#f6f6f2] p-3.5 text-xs sm:text-sm font-mono-meta text-[#111111] focus:outline-none resize-y"
          />
        </div>
      </div>
      {error && (
        <div className="rounded-xl bg-[#fff1ee] border border-[#ff3b1f]/30 px-4 py-2.5 text-xs text-[#c8230b]">
          Invalid JSON: {error}
        </div>
      )}
      {!error && output && (
        <div className="rounded-xl bg-[#e8f8f1] border border-[#059669]/30 px-4 py-2.5 text-xs font-mono-meta text-[#047857]">
          ✓ Valid JSON
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => process('format')} className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer">
          Format
        </button>
        <button type="button" onClick={() => process('minify')} className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer">
          Minify
        </button>
        <CopyBtn text={output} label="Copy result" />
      </div>
    </div>
  );
};

/* ---------------- Base64 ---------------- */
function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function decodeBase64(value: string): string {
  const binary = atob(value.replace(/\s+/g, ''));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const Base64Tool: React.FC = () => {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('Hello from Dipendra Tamang (Dipen) — नमस्ते');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const run = () => {
    try {
      const result = mode === 'encode' ? encodeBase64(input) : decodeBase64(input);
      setOutput(result);
      setError(null);
    } catch {
      setOutput('');
      setError(
        mode === 'decode'
          ? 'That does not look like valid Base64. Check for missing characters.'
          : 'Could not encode this text.'
      );
    }
  };

  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['encode', 'decode'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              mode === m
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
            }`}
          >
            {m === 'encode' ? 'Text → Base64' : 'Base64 → Text'}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="b64-in" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            {mode === 'encode' ? 'Plain text' : 'Base64 input'}
          </label>
          <textarea
            id="b64-in"
            rows={7}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3.5 text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y break-all"
          />
        </div>
        <div>
          <label htmlFor="b64-out" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Result
          </label>
          <textarea
            id="b64-out"
            rows={7}
            readOnly
            value={error ? '' : output}
            spellCheck={false}
            className="w-full rounded-xl border border-[#e2e2da] bg-[#f6f6f2] p-3.5 text-sm font-mono-meta text-[#111111] focus:outline-none resize-y break-all"
          />
        </div>
      </div>
      {error && <p className="text-xs text-[#c8230b]">{error}</p>}
      <CopyBtn text={error ? '' : output} label="Copy result" />
    </div>
  );
};

/* ---------------- Password ---------------- */
const CHARSETS: Record<string, string> = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
};

function randomInt(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value = 0;
  do {
    crypto.getRandomValues(arr);
    value = arr[0];
  } while (value >= limit);
  return value % max;
}

function generatePassword(opts: { length: number; lower: boolean; upper: boolean; numbers: boolean; symbols: boolean; noAmbiguous: boolean }): string {
  let pool = '';
  if (opts.lower) pool += CHARSETS.lower;
  if (opts.upper) pool += CHARSETS.upper;
  if (opts.numbers) pool += CHARSETS.numbers;
  if (opts.symbols) pool += CHARSETS.symbols;
  if (opts.noAmbiguous) pool = pool.replace(/[Il1O0o]/g, '');
  if (!pool) return '';

  const chars: string[] = [];
  for (let i = 0; i < opts.length; i += 1) {
    chars.push(pool[randomInt(pool.length)]);
  }
  // Fisher–Yates shuffle with crypto randomness
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

const PasswordTool: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [length, setLength] = useState(20);
  const [lower, setLower] = useState(true);
  const [upper, setUpper] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [noAmbiguous, setNoAmbiguous] = useState(false);
  const [password, setPassword] = useState('');

  const regenerate = useCallback(() => {
    setPassword(generatePassword({ length, lower, upper, numbers, symbols, noAmbiguous }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [length, lower, upper, numbers, symbols, noAmbiguous]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const activeCount = [lower, upper, numbers, symbols].filter(Boolean).length;
  const strength = !password
    ? 0
    : length >= 18 && activeCount >= 3
      ? 4
      : length >= 14 && activeCount >= 2
        ? 3
        : length >= 10
          ? 2
          : 1;
  const strengthLabel = ['', 'Weak', 'Fair', 'Strong', 'Very Strong'][strength];
  const strengthColor = ['', 'bg-[#ff3b1f]', 'bg-[#f59e0b]', 'bg-[#1f4eff]', 'bg-[#059669]'][strength];

  const toggleClass = 'flex items-center gap-2 text-sm text-[#333330] cursor-pointer';

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <code className="text-base sm:text-xl font-mono-meta font-semibold text-[#111111] break-all">
          {password || 'Select at least one character type'}
        </code>
        <div className="flex items-center gap-2 shrink-0">
          <button type="button" onClick={regenerate} className="btn-cobalt px-4 py-2 text-xs font-mono-meta uppercase cursor-pointer">
            Regenerate
          </button>
          <button
            type="button"
            disabled={!password}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(password);
                onNotice('Password copied');
              } catch {
                /* ignore */
              }
            }}
            className="btn-ghost-studio px-4 py-2 text-xs font-mono-meta uppercase cursor-pointer disabled:opacity-40"
          >
            Copy
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono-meta font-semibold uppercase text-[#5a5a55]">
          <span>Strength</span>
          <span>{strengthLabel}</span>
        </div>
        <div className="h-2 rounded-full bg-[#e2e2da] overflow-hidden">
          <div className={`h-full transition-all ${strengthColor}`} style={{ width: `${strength * 25}%` }} />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="pw-length" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55]">
          Length: {length} characters
        </label>
        <input
          id="pw-length"
          type="range"
          min={8}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full accent-[#1f4eff]"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        <label className={toggleClass}>
          <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} />
          Lowercase (a–z)
        </label>
        <label className={toggleClass}>
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
          Uppercase (A–Z)
        </label>
        <label className={toggleClass}>
          <input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} />
          Numbers (0–9)
        </label>
        <label className={toggleClass}>
          <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />
          Symbols (!@#$…)
        </label>
        <label className={toggleClass}>
          <input type="checkbox" checked={noAmbiguous} onChange={(e) => setNoAmbiguous(e.target.checked)} />
          Exclude ambiguous (I l 1 O 0 o)
        </label>
      </div>

      <p className="text-[11px] font-mono-meta text-[#888880]">
        Generated locally with your browser&apos;s crypto.getRandomValues — nothing is sent over the network.
      </p>
    </div>
  );
};

/* ---------------- Hash ---------------- */
const HASH_ALGOS = [
  { id: 'SHA-256', label: 'SHA-256' },
  { id: 'SHA-1', label: 'SHA-1' },
  { id: 'SHA-512', label: 'SHA-512' },
] as const;

const HashTool: React.FC = () => {
  const [algo, setAlgo] = useState<(typeof HASH_ALGOS)[number]['id']>('SHA-256');
  const [input, setInput] = useState('');
  const [digest, setDigest] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!input) {
      setDigest('');
      setError(null);
      return;
    }
    (async () => {
      try {
        if (!window.crypto?.subtle) {
          throw new Error('Web Crypto API is not available in this browser context (requires HTTPS).');
        }
        const bytes = new TextEncoder().encode(input);
        const hashBuffer = await window.crypto.subtle.digest(algo, bytes);
        const hex = Array.from(new Uint8Array(hashBuffer))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (cancelled) return;
        setDigest(hex);
        setError(null);
      } catch (err: any) {
        if (cancelled) return;
        setDigest('');
        setError(err?.message || 'Could not compute hash.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [algo, input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {HASH_ALGOS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAlgo(a.id)}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              algo === a.id
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor="hash-in" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
          Text to hash
        </label>
        <textarea
          id="hash-in"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type any text to hash..."
          spellCheck={false}
          className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3.5 text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
        />
      </div>
      <div className="rounded-xl border border-[#e2e2da] bg-[#f6f6f2] p-3.5 min-h-[64px] flex items-center">
        {error ? (
          <span className="text-xs text-[#c8230b]">{error}</span>
        ) : (
          <code className="text-xs sm:text-sm font-mono-meta text-[#111111] break-all">{digest || 'Hash output appears here…'}</code>
        )}
      </div>
      <CopyBtn text={digest} label={`Copy ${algo}`} />
    </div>
  );
};

/* ---------------- Word counter ---------------- */
const CounterTool: React.FC = () => {
  const [text, setText] = useState('');
  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed ? (trimmed.match(/[.!?]+(?:\s|$)/g) || []).length || 1 : 0;
    const lines = text ? text.split('\n').length : 0;
    const minutes = Math.max(0, Math.round(words / 200));
    return { words, chars, charsNoSpaces, sentences, lines, minutes };
  }, [text]);

  return (
    <div className="space-y-4">
      <textarea
        rows={10}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here..."
        className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.chars },
          { label: 'No Spaces', value: stats.charsNoSpaces },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Lines', value: stats.lines },
          { label: 'Read Time', value: `${stats.minutes || 1} min` },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-3.5 text-center">
            <div className="font-display text-2xl font-bold text-[#111111]">{item.value}</div>
            <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.06em] text-[#888880] mt-0.5">
              {item.label}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <CopyBtn text={text} label="Copy text" />
        <button
          type="button"
          disabled={!text}
          onClick={() => setText('')}
          className="px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border border-[#e2e2da] bg-white text-[#5a5a55] hover:border-[#ff3b1f] hover:text-[#ff3b1f] transition cursor-pointer disabled:opacity-40"
        >
          Clear
        </button>
      </div>
    </div>
  );
};

/* ---------------- Unit converter ---------------- */
const UNIT_GROUPS: Record<string, { unit: string; factorToBase: number }[]> = {
  Length: [
    { unit: 'Millimeter (mm)', factorToBase: 0.001 },
    { unit: 'Centimeter (cm)', factorToBase: 0.01 },
    { unit: 'Meter (m)', factorToBase: 1 },
    { unit: 'Kilometer (km)', factorToBase: 1000 },
    { unit: 'Inch (in)', factorToBase: 0.0254 },
    { unit: 'Foot (ft)', factorToBase: 0.3048 },
    { unit: 'Mile (mi)', factorToBase: 1609.344 },
  ],
  Weight: [
    { unit: 'Milligram (mg)', factorToBase: 1e-6 },
    { unit: 'Gram (g)', factorToBase: 0.001 },
    { unit: 'Kilogram (kg)', factorToBase: 1 },
    { unit: 'Tola (Nepal)', factorToBase: 0.0116638 },
    { unit: 'Pound (lb)', factorToBase: 0.45359237 },
    { unit: 'Ounce (oz)', factorToBase: 0.028349523 },
  ],
  'Data size': [
    { unit: 'Byte (B)', factorToBase: 1 },
    { unit: 'Kilobyte (KB)', factorToBase: 1024 },
    { unit: 'Megabyte (MB)', factorToBase: 1024 ** 2 },
    { unit: 'Gigabyte (GB)', factorToBase: 1024 ** 3 },
    { unit: 'Terabyte (TB)', factorToBase: 1024 ** 4 },
  ],
  Time: [
    { unit: 'Second (s)', factorToBase: 1 },
    { unit: 'Minute (min)', factorToBase: 60 },
    { unit: 'Hour (h)', factorToBase: 3600 },
    { unit: 'Day (d)', factorToBase: 86400 },
  ],
};

const TEMP_UNITS = ['Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)'];

function convertTemp(value: number, from: string, to: string): number {
  let celsius = value;
  if (from === 'Fahrenheit (°F)') celsius = ((value - 32) * 5) / 9;
  else if (from === 'Kelvin (K)') celsius = value - 273.15;
  if (to === 'Fahrenheit (°F)') return (celsius * 9) / 5 + 32;
  if (to === 'Kelvin (K)') return celsius + 273.15;
  return celsius;
}

const UnitsTool: React.FC = () => {
  const [category, setCategory] = useState('Length');
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState(UNIT_GROUPS.Length[2].unit);
  const [to, setTo] = useState(UNIT_GROUPS.Length[5].unit);

  const isTemp = category === 'Temperature';
  const units = isTemp ? TEMP_UNITS : UNIT_GROUPS[category].map((u) => u.unit);

  const switchCategory = (next: string) => {
    setCategory(next);
    const list = next === 'Temperature' ? TEMP_UNITS : UNIT_GROUPS[next].map((u) => u.unit);
    setFrom(list[0]);
    setTo(list[1] || list[0]);
  };

  let result = '';
  const num = Number(value);
  if (value.trim() !== '' && Number.isFinite(num)) {
    if (isTemp) {
      const converted = convertTemp(num, from, to);
      result = Number(converted.toFixed(4)).toString();
    } else {
      const list = UNIT_GROUPS[category];
      const fromItem = list.find((u) => u.unit === from);
      const toItem = list.find((u) => u.unit === to);
      if (fromItem && toItem) {
        const converted = (num * fromItem.factorToBase) / toItem.factorToBase;
        result = Number(converted.toPrecision(10)).toString();
      }
    }
  }

  const selectClass =
    'w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[...Object.keys(UNIT_GROUPS), 'Temperature'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => switchCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              category === cat
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4 items-end">
        <div>
          <label htmlFor="unit-value" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Value
          </label>
          <input
            id="unit-value"
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className={selectClass}
          />
        </div>
        <div>
          <label htmlFor="unit-from" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            From
          </label>
          <select id="unit-from" value={from} onChange={(e) => setFrom(e.target.value)} className={selectClass}>
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="unit-to" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            To
          </label>
          <select id="unit-to" value={to} onChange={(e) => setTo(e.target.value)} className={selectClass}>
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-[#1f4eff]/25 bg-[#eef2ff] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#1f4eff]">
            Result
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#111111] break-all">
            {result ? `${value} ${from} = ${result} ${to}` : 'Enter a value to convert'}
          </div>
        </div>
        <CopyBtn text={result} label="Copy result" />
      </div>
    </div>
  );
};

/* ---------------- Case converter ---------------- */
function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
function toCamelCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^./, (c) => c.toLowerCase());
}
function toSnakeCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const CaseTool: React.FC = () => {
  const [input, setInput] = useState('');
  const outputs = useMemo(() => {
    const trimmed = input.trim();
    return [
      { label: 'UPPERCASE', value: input.toUpperCase() },
      { label: 'lowercase', value: input.toLowerCase() },
      { label: 'Title Case', value: toTitleCase(input) },
      { label: 'Sentence case', value: trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase() : '' },
      { label: 'camelCase', value: toCamelCase(input) },
      { label: 'snake_case', value: toSnakeCase(input) },
      { label: 'kebab-case', value: toSnakeCase(input).replace(/_/g, '-') },
    ];
  }, [input]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="case-in" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
          Input text
        </label>
        <textarea
          id="case-in"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste text to convert..."
          className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {outputs.map((item) => (
          <div key={item.label} className="rounded-xl border border-[#e2e2da] bg-[#f6f6f2] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.08em] text-[#888880]">
                {item.label}
              </span>
              <CopyBtn text={item.value} />
            </div>
            <div className="text-sm font-mono-meta text-[#111111] break-all min-h-[20px]">
              {item.value || '—'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- Shell ---------------- */
const DevToolbox: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [sub, setSub] = useState<SubTool>('json');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">Developer &amp; Text Toolbox</h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            JSON, Base64, passwords, hashing, word counter, unit converter, case converter, diff checker, JWT decoder, regex tester, cron explainer and JSON ↔ YAML — all processed locally in your browser.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#e8f8f1] text-[#059669] font-mono-meta text-[11px] font-semibold uppercase">
          12 tools in one
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUB_TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id)}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              sub === t.id
                ? 'bg-[#1f4eff] text-white border-[#1f4eff]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#1f4eff] hover:text-[#1f4eff]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="pt-1">
        {sub === 'json' && <JsonTool />}
        {sub === 'base64' && <Base64Tool />}
        {sub === 'password' && <PasswordTool onNotice={onNotice} />}
        {sub === 'hash' && <HashTool />}
        {sub === 'counter' && <CounterTool />}
        {sub === 'units' && <UnitsTool />}
        {sub === 'case' && <CaseTool />}
        {sub === 'diff' && <DiffTool />}
        {sub === 'jwt' && <JwtTool />}
        {sub === 'regex' && <RegexTool />}
        {sub === 'cron' && <CronTool />}
        {sub === 'jsonyaml' && <JsonYamlTool />}
      </div>
    </div>
  );
};

export default DevToolbox;
