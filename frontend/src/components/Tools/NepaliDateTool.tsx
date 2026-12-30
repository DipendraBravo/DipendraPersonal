import React, { useMemo, useState } from 'react';
import NepaliDate from 'nepali-date-converter';

const BS_MONTHS = [
  'Baisakh',
  'Jestha',
  'Asar',
  'Shrawan',
  'Bhadra',
  'Aswin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
];

const BS_YEARS = Array.from({ length: 91 }, (_, i) => 2000 + i); // 2000–2090 BS

function toAdReadable(year: number, monthIndex: number, date: number): string {
  return new Date(year, monthIndex, date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

const NepaliDateTool: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const today = useMemo(() => {
    const now = new Date();
    const bs = NepaliDate.fromAD(now).getBS();
    return { now, bs };
  }, []);

  const [direction, setDirection] = useState<'bs-to-ad' | 'ad-to-bs'>('bs-to-ad');

  const [bsYear, setBsYear] = useState<number>(today.bs.year);
  const [bsMonth, setBsMonth] = useState<number>(today.bs.month);
  const [bsDay, setBsDay] = useState<number>(today.bs.date);

  const [adDate, setAdDate] = useState<string>(
    `${today.now.getFullYear()}-${pad2(today.now.getMonth() + 1)}-${pad2(today.now.getDate())}`
  );

  const [copied, setCopied] = useState(false);

  let resultPrimary = '';
  let resultSecondary = '';
  let resultError: string | null = null;

  if (direction === 'bs-to-ad') {
    try {
      const day = Math.trunc(Number(bsDay));
      if (!Number.isFinite(day) || day < 1) throw new Error('Enter a valid day (1–32).');
      const nep = new NepaliDate(Number(bsYear), Number(bsMonth), day);
      const ad = nep.getAD();
      resultPrimary = toAdReadable(ad.year, ad.month, ad.date);
      resultSecondary = `${ad.year}-${pad2(ad.month + 1)}-${pad2(ad.date)}`;
    } catch (err: any) {
      resultError = err?.message || 'That date is not valid in the Bikram Sambat calendar.';
    }
  } else {
    try {
      const match = adDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!match) throw new Error('Please pick a valid English (AD) date.');
      const y = Number(match[1]);
      const m = Number(match[2]) - 1;
      const d = Number(match[3]);
      const jsDate = new Date(y, m, d);
      if (jsDate.getFullYear() !== y || jsDate.getMonth() !== m || jsDate.getDate() !== d) {
        throw new Error('Please pick a valid English (AD) date.');
      }
      const nep = NepaliDate.fromAD(jsDate);
      const bs = nep.getBS();
      resultPrimary = `${BS_MONTHS[bs.month]} ${bs.date}, ${bs.year} BS`;
      resultSecondary = `${bs.year}-${pad2(bs.month + 1)}-${pad2(bs.date)} BS · ${jsDate.toLocaleDateString('en-US', { weekday: 'long' })}`;
    } catch (err: any) {
      resultError = err?.message || 'That date is outside the supported range (2000–2090 BS).';
    }
  }

  const copyResult = async () => {
    if (!resultPrimary) return;
    try {
      await navigator.clipboard.writeText(resultPrimary);
      setCopied(true);
      onNotice('Converted date copied');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const setToToday = () => {
    const now = new Date();
    const bs = NepaliDate.fromAD(now).getBS();
    setBsYear(bs.year);
    setBsMonth(bs.month);
    setBsDay(bs.date);
    setAdDate(`${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`);
  };

  const inputClass =
    'w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#ff3b1f] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            Nepali Date Converter
          </h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Convert Bikram Sambat (BS) dates to English (AD) dates and back instantly.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#fff1ee] text-[#ff3b1f] font-mono-meta text-[11px] font-semibold uppercase">
          BS ↔ AD · 2000–2090
        </span>
      </div>

      {/* Today cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-4">
          <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#888880]">
            Today in Nepal (BS)
          </div>
          <div className="font-display text-xl font-bold text-[#111111] mt-1">
            {BS_MONTHS[today.bs.month]} {today.bs.date}, {today.bs.year} BS
          </div>
        </div>
        <div className="rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-4">
          <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#888880]">
            Today in English (AD)
          </div>
          <div className="font-display text-xl font-bold text-[#111111] mt-1">
            {toAdReadable(today.now.getFullYear(), today.now.getMonth(), today.now.getDate())}
          </div>
        </div>
      </div>

      {/* Direction switch */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDirection('bs-to-ad')}
          className={`px-5 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
            direction === 'bs-to-ad'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
          }`}
        >
          BS → AD (Nepali to English)
        </button>
        <button
          type="button"
          onClick={() => setDirection('ad-to-bs')}
          className={`px-5 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
            direction === 'ad-to-bs'
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
          }`}
        >
          AD → BS (English to Nepali)
        </button>
        <button
          type="button"
          onClick={setToToday}
          className="px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase text-[#1f4eff] border border-[#e2e2da] bg-white hover:border-[#1f4eff] transition cursor-pointer"
        >
          Reset to today
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-start">
        {/* Inputs */}
        <div className="space-y-3 rounded-2xl border border-[#e2e2da] bg-white p-5">
          {direction === 'bs-to-ad' ? (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="bs-year" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    BS Year
                  </label>
                  <select
                    id="bs-year"
                    value={bsYear}
                    onChange={(e) => setBsYear(Number(e.target.value))}
                    className={inputClass}
                  >
                    {BS_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bs-month" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    Month
                  </label>
                  <select
                    id="bs-month"
                    value={bsMonth}
                    onChange={(e) => setBsMonth(Number(e.target.value))}
                    className={inputClass}
                  >
                    {BS_MONTHS.map((m, idx) => (
                      <option key={m} value={idx}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bs-day" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    Day
                  </label>
                  <input
                    id="bs-day"
                    type="number"
                    min={1}
                    max={32}
                    value={bsDay}
                    onChange={(e) => setBsDay(Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
              </div>
              <p className="text-[11px] font-mono-meta text-[#888880]">
                Enter a Bikram Sambat date, e.g. 2082 Falgun 14.
              </p>
            </>
          ) : (
            <>
              <div>
                <label htmlFor="ad-date" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                  English (AD) date
                </label>
                <input
                  id="ad-date"
                  type="date"
                  value={adDate}
                  onChange={(e) => setAdDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <p className="text-[11px] font-mono-meta text-[#888880]">
                Pick any English date between 1943 and 2034 AD (2000–2090 BS).
              </p>
            </>
          )}
        </div>

        {/* Result */}
        <div className="rounded-2xl border border-[#1f4eff]/25 bg-[#eef2ff] p-5 space-y-3 min-h-[150px] flex flex-col justify-center">
          {resultError ? (
            <p className="text-sm text-[#c8230b]">{resultError}</p>
          ) : (
            <>
              <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#1f4eff]">
                Converted date
              </div>
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#111111] leading-tight">
                {resultPrimary}
              </div>
              <div className="text-xs font-mono-meta text-[#5a5a55]">{resultSecondary}</div>
              <div>
                <button
                  type="button"
                  onClick={copyResult}
                  className="px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase bg-white border border-[#c8d3ff] text-[#1f4eff] hover:border-[#1f4eff] transition cursor-pointer"
                >
                  {copied ? '✓ Copied' : 'Copy result'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NepaliDateTool;
