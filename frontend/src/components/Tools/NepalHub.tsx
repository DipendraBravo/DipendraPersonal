import React, { useMemo, useState } from 'react';

type NepalTab = 'land' | 'typing' | 'finance';

/* ---------------- Land Area Converter ---------------- */
const SQFT_PER_SQM = 10.7639104;
const SQFT_PER_ROPANI = 5476;
const SQFT_PER_AANA = 342.25;
const SQFT_PER_PAISA = 85.5625;
const SQFT_PER_DAM = 21.390625;

const SQFT_PER_BIGHA = 72900;
const SQFT_PER_KATTHA = 3645;
const SQFT_PER_DHUR = 182.25;

const SQFT_PER_ACRE = 43560;
const SQFT_PER_HECTARE = 107639.104;

function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '0';
  return Number(n.toFixed(digits)).toString();
}

const LandConverter: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [source, setSource] = useState<'hill' | 'terai' | 'sqft' | 'sqm'>('hill');

  const [ropani, setRopani] = useState('1');
  const [aana, setAana] = useState('0');
  const [paisa, setPaisa] = useState('0');
  const [dam, setDam] = useState('0');

  const [bigha, setBigha] = useState('0');
  const [kattha, setKattha] = useState('1');
  const [dhur, setDhur] = useState('0');

  const [sqftIn, setSqftIn] = useState('5476');
  const [sqmIn, setSqmIn] = useState('508.74');

  const totalSqFt = useMemo(() => {
    const n = (v: string) => Math.max(0, Number(v) || 0);
    if (source === 'hill') {
      return n(ropani) * SQFT_PER_ROPANI + n(aana) * SQFT_PER_AANA + n(paisa) * SQFT_PER_PAISA + n(dam) * SQFT_PER_DAM;
    }
    if (source === 'terai') {
      return n(bigha) * SQFT_PER_BIGHA + n(kattha) * SQFT_PER_KATTHA + n(dhur) * SQFT_PER_DHUR;
    }
    if (source === 'sqm') {
      return n(sqmIn) * SQFT_PER_SQM;
    }
    return n(sqftIn);
  }, [source, ropani, aana, paisa, dam, bigha, kattha, dhur, sqftIn, sqmIn]);

  const breakdown = useMemo(() => {
    let remH = totalSqFt;
    const r = Math.floor(remH / SQFT_PER_ROPANI); remH -= r * SQFT_PER_ROPANI;
    const a = Math.floor(remH / SQFT_PER_AANA); remH -= a * SQFT_PER_AANA;
    const p = Math.floor(remH / SQFT_PER_PAISA); remH -= p * SQFT_PER_PAISA;
    const d = remH / SQFT_PER_DAM;

    let remT = totalSqFt;
    const b = Math.floor(remT / SQFT_PER_BIGHA); remT -= b * SQFT_PER_BIGHA;
    const k = Math.floor(remT / SQFT_PER_KATTHA); remT -= k * SQFT_PER_KATTHA;
    const dh = remT / SQFT_PER_DHUR;

    return {
      hillText: `${r} Ropani · ${a} Aana · ${p} Paisa · ${fmt(d, 2)} Dam`,
      teraiText: `${b} Bigha · ${k} Kattha · ${fmt(dh, 2)} Dhur`,
      sqft: totalSqFt,
      sqm: totalSqFt / SQFT_PER_SQM,
      acre: totalSqFt / SQFT_PER_ACRE,
      hectare: totalSqFt / SQFT_PER_HECTARE,
    };
  }, [totalSqFt]);

  const inputClass =
    'w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3 py-2 text-sm font-mono-meta text-[#111111] focus:border-[#ff3b1f] focus:outline-none';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'hill', label: 'Ropani – Aana – Paisa – Dam' },
          { id: 'terai', label: 'Bigha – Kattha – Dhur' },
          { id: 'sqft', label: 'Square Feet (sq.ft)' },
          { id: 'sqm', label: 'Square Meter (sq.m)' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSource(item.id as 'hill' | 'terai' | 'sqft' | 'sqm')}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold border transition cursor-pointer ${
              source === item.id
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#e2e2da] bg-white p-5">
        {source === 'hill' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Ropani</label><input type="number" min={0} value={ropani} onChange={(e) => setRopani(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Aana</label><input type="number" min={0} value={aana} onChange={(e) => setAana(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Paisa</label><input type="number" min={0} value={paisa} onChange={(e) => setPaisa(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Dam</label><input type="number" min={0} value={dam} onChange={(e) => setDam(e.target.value)} className={inputClass} /></div>
          </div>
        )}
        {source === 'terai' && (
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Bigha</label><input type="number" min={0} value={bigha} onChange={(e) => setBigha(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Kattha</label><input type="number" min={0} value={kattha} onChange={(e) => setKattha(e.target.value)} className={inputClass} /></div>
            <div><label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Dhur</label><input type="number" min={0} value={dhur} onChange={(e) => setDhur(e.target.value)} className={inputClass} /></div>
          </div>
        )}
        {source === 'sqft' && (
          <div className="max-w-xs">
            <label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Area in Square Feet (sq.ft)</label>
            <input type="number" min={0} value={sqftIn} onChange={(e) => setSqftIn(e.target.value)} className={inputClass} />
          </div>
        )}
        {source === 'sqm' && (
          <div className="max-w-xs">
            <label className="block text-xs font-mono-meta uppercase text-[#5a5a55] mb-1">Area in Square Meter (sq.m)</label>
            <input type="number" min={0} value={sqmIn} onChange={(e) => setSqmIn(e.target.value)} className={inputClass} />
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#ff3b1f]/25 bg-[#fff1ee] p-5 space-y-1">
          <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#ff3b1f]">Hilly System (Kathmandu)</div>
          <div className="font-display text-xl font-bold text-[#111111]">{breakdown.hillText}</div>
          <div className="text-xs font-mono-meta text-[#5a5a55]">= {fmt(breakdown.sqft / SQFT_PER_AANA, 3)} Aana total</div>
        </div>
        <div className="rounded-2xl border border-[#1f4eff]/25 bg-[#eef2ff] p-5 space-y-1">
          <div className="text-[10px] font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#1f4eff]">Terai System</div>
          <div className="font-display text-xl font-bold text-[#111111]">{breakdown.teraiText}</div>
          <div className="text-xs font-mono-meta text-[#5a5a55]">= {fmt(breakdown.sqft / SQFT_PER_KATTHA, 3)} Kattha total</div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Sq. Feet', value: fmt(breakdown.sqft, 2) },
          { label: 'Sq. Meter', value: fmt(breakdown.sqm, 2) },
          { label: 'Acre', value: fmt(breakdown.acre, 4) },
          { label: 'Hectare', value: fmt(breakdown.hectare, 5) },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-4 text-center">
            <div className="font-display text-xl font-bold text-[#111111]">{card.value}</div>
            <div className="text-[10px] font-mono-meta font-semibold uppercase text-[#888880] mt-0.5">{card.label}</div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          const text = `${breakdown.hillText}\n${breakdown.teraiText}\n${fmt(breakdown.sqft, 2)} sq.ft | ${fmt(breakdown.sqm, 2)} sq.m`;
          navigator.clipboard?.writeText(text);
          onNotice('Land area conversion copied');
        }}
        className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer"
      >
        Copy Summary
      </button>
    </div>
  );
};

/* ---------------- Romanized Nepali Typing ---------------- */
const CONSONANTS: Array<[string, string]> = [
  ['ksh', 'क्ष'], ['gya', 'ज्ञ'], ['chh', 'छ'], ['tr', 'त्र'],
  ['kh', 'ख'], ['gh', 'घ'], ['ng', 'ङ'], ['ch', 'च'], ['jh', 'झ'], ['yn', 'ञ'],
  ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'],
  ['T', 'ट'], ['Th', 'ठ'], ['D', 'ड'], ['Dh', 'ढ'], ['N', 'ण'], ['S', 'ष'],
  ['k', 'क'], ['g', 'ग'], ['c', 'च'], ['j', 'ज'],
  ['t', 'त'], ['d', 'द'], ['n', 'न'],
  ['p', 'प'], ['f', 'फ'], ['b', 'ब'], ['m', 'म'],
  ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['w', 'व'], ['v', 'व'],
  ['s', 'स'], ['h', 'ह'], ['z', 'ज'],
];

const MATRAS: Array<[string, string]> = [
  ['aa', 'ा'], ['ee', 'ी'], ['ii', 'ी'], ['oo', 'ू'], ['uu', 'ू'],
  ['ai', 'ै'], ['au', 'ौ'], ['ri', 'ृ'],
  ['a', ''], ['i', 'ि'], ['u', 'ु'], ['e', 'े'], ['o', 'ो'],
];

const VOWELS: Array<[string, string]> = [
  ['aa', 'आ'], ['ee', 'ई'], ['ii', 'ई'], ['oo', 'ऊ'], ['uu', 'ऊ'],
  ['ai', 'ऐ'], ['au', 'औ'], ['ri', 'ऋ'],
  ['a', 'अ'], ['i', 'इ'], ['u', 'उ'], ['e', 'ए'], ['o', 'ओ'],
];

const DIGITS: Record<string, string> = {
  '0': '०', '1': '१', '2': '२', '3': '३', '4': '४',
  '5': '५', '6': '६', '7': '७', '8': '८', '9': '९',
};

function romanToNepali(input: string): string {
  let i = 0;
  let out = '';
  while (i < input.length) {
    const ch = input[i];
    if (DIGITS[ch]) {
      out += DIGITS[ch];
      i += 1;
      continue;
    }
    if (ch === '*') {
      out += 'ं';
      i += 1;
      continue;
    }
    if (ch === '^') {
      out += 'ँ';
      i += 1;
      continue;
    }
    if (ch === '|') {
      out += '।';
      i += 1;
      continue;
    }

    const slice = input.slice(i);
    const cMatch = CONSONANTS.find(([rom]) => slice.startsWith(rom));
    if (cMatch) {
      const [rom, dev] = cMatch;
      i += rom.length;
      const after = input.slice(i);
      const mMatch = MATRAS.find(([mr]) => after.startsWith(mr));
      if (mMatch) {
        out += dev + mMatch[1];
        i += mMatch[0].length;
      } else {
        const nextIsC = CONSONANTS.some(([cr]) => after.startsWith(cr));
        out += nextIsC ? dev + '्' : dev;
      }
      continue;
    }

    const vMatch = VOWELS.find(([rom]) => slice.startsWith(rom));
    if (vMatch) {
      out += vMatch[1];
      i += vMatch[0].length;
      continue;
    }

    out += ch;
    i += 1;
  }
  return out;
}

const NepaliTyping: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [roman, setRoman] = useState('namaste! mero naam dipendra tamang ho.');
  const unicode = useMemo(() => romanToNepali(roman), [roman]);

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="rom-in" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Type in Romanized Nepali
          </label>
          <textarea
            id="rom-in"
            rows={7}
            value={roman}
            onChange={(e) => setRoman(e.target.value)}
            placeholder="e.g. namaste sathi, k chha khabar?"
            className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] p-3.5 text-sm text-[#111111] focus:border-[#ff3b1f] focus:outline-none resize-y"
          />
        </div>
        <div>
          <label htmlFor="uni-out" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
            Nepali Unicode Output
          </label>
          <textarea
            id="uni-out"
            rows={7}
            readOnly
            value={unicode}
            className="w-full rounded-xl border border-[#e2e2da] bg-[#f6f6f2] p-3.5 text-lg text-[#111111] focus:outline-none resize-y"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(unicode);
            onNotice('Nepali Unicode copied');
          }}
          className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer"
        >
          Copy Unicode
        </button>
        <button
          type="button"
          onClick={() => setRoman('')}
          className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer"
        >
          Clear
        </button>
      </div>

      <p className="text-[11px] font-mono-meta text-[#888880]">
        Tips: Use capital <strong>T, D, N, S</strong> for ट, ड, ण, ष · <strong>*</strong> for अनुस्वार (ं) · <strong>^</strong> for चन्द्रविन्दु (ँ) · <strong>|</strong> for पूर्णविराम (।).
      </p>
    </div>
  );
};

/* ---------------- EMI & Nepal Tax Estimator ---------------- */
function computeNepalTax(annualGross: number, marital: 'single' | 'couple', deductions: number) {
  const taxable = Math.max(0, annualGross - deductions);
  const firstSlab = marital === 'couple' ? 600000 : 500000;
  const slabs: Array<{ limit: number; rate: number }> = [
    { limit: firstSlab, rate: 0.01 },
    { limit: 200000, rate: 0.1 },
    { limit: 300000, rate: 0.2 },
    { limit: 2000000 - (firstSlab + 500000), rate: 0.3 },
    { limit: Infinity, rate: 0.36 },
  ];

  let remaining = taxable;
  let totalTax = 0;
  for (const slab of slabs) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, Math.max(0, slab.limit));
    totalTax += chunk * slab.rate;
    remaining -= chunk;
  }
  return { taxable, totalTax, monthlyTax: totalTax / 12, netAnnual: Math.max(0, annualGross - totalTax) };
}

const FinanceTools: React.FC = () => {
  const [principal, setPrincipal] = useState(2500000);
  const [rate, setRate] = useState(11.5);
  const [years, setYears] = useState(15);

  const emiResult = useMemo(() => {
    const p = Math.max(0, principal);
    const r = Math.max(0, rate) / 12 / 100;
    const n = Math.max(1, years * 12);
    const emi = r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPay = emi * n;
    return { emi, totalPay, totalInterest: Math.max(0, totalPay - p) };
  }, [principal, rate, years]);

  const [monthlySalary, setMonthlySalary] = useState(120000);
  const [marital, setMarital] = useState<'single' | 'couple'>('single');
  const [annualDeduction, setAnnualDeduction] = useState(0);
  const taxResult = useMemo(
    () => computeNepalTax(monthlySalary * 12, marital, annualDeduction),
    [monthlySalary, marital, annualDeduction]
  );

  const npr = (v: number) => `NPR ${Math.round(v).toLocaleString('en-US')}`;
  const inputClass =
    'w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3 py-2 text-sm font-mono-meta text-[#111111] focus:border-[#1f4eff] focus:outline-none';

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-[#e2e2da] bg-white p-5 space-y-4">
        <div className="text-xs font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#1f4eff]">
          Loan EMI Calculator
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-mono-meta text-[#5a5a55] mb-1">Loan Amount (NPR)</label>
            <input type="number" min={0} step={50000} value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono-meta text-[#5a5a55] mb-1">Interest Rate (% / yr)</label>
              <input type="number" min={0} max={40} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-mono-meta text-[#5a5a55] mb-1">Tenure (Years)</label>
              <input type="number" min={1} max={40} value={years} onChange={(e) => setYears(Number(e.target.value))} className={inputClass} />
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-[#1f4eff]/25 bg-[#eef2ff] p-4 space-y-1">
          <div className="text-[10px] font-mono-meta uppercase text-[#1f4eff]">Monthly EMI</div>
          <div className="font-display text-2xl font-bold text-[#111111]">{npr(emiResult.emi)}</div>
          <div className="text-xs font-mono-meta text-[#5a5a55]">
            Total Interest: {npr(emiResult.totalInterest)} · Total Payable: {npr(emiResult.totalPay)}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2e2da] bg-white p-5 space-y-4">
        <div className="text-xs font-mono-meta font-semibold uppercase tracking-[0.1em] text-[#ff3b1f]">
          Nepal Income Tax Estimator
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono-meta text-[#5a5a55] mb-1">Monthly Gross (NPR)</label>
              <input type="number" min={0} step={5000} value={monthlySalary} onChange={(e) => setMonthlySalary(Number(e.target.value))} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-mono-meta text-[#5a5a55] mb-1">Filing Status</label>
              <select value={marital} onChange={(e) => setMarital(e.target.value as 'single' | 'couple')} className={inputClass}>
                <option value="single">Single (Unmarried)</option>
                <option value="couple">Couple (Married)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono-meta text-[#5a5a55] mb-1">Annual Deductions (SSF / CIT / Insurance)</label>
            <input type="number" min={0} step={10000} value={annualDeduction} onChange={(e) => setAnnualDeduction(Number(e.target.value))} className={inputClass} />
          </div>
        </div>
        <div className="rounded-2xl border border-[#ff3b1f]/25 bg-[#fff1ee] p-4 space-y-1">
          <div className="text-[10px] font-mono-meta uppercase text-[#ff3b1f]">Estimated Tax</div>
          <div className="font-display text-2xl font-bold text-[#111111]">{npr(taxResult.totalTax)} / year</div>
          <div className="text-xs font-mono-meta text-[#5a5a55]">
            Monthly Tax: {npr(taxResult.monthlyTax)} · Est. Net Yearly: {npr(taxResult.netAnnual)}
          </div>
        </div>
        <p className="text-[10px] font-mono-meta text-[#888880]">
          Estimate only using common standard slabs (1%, 10%, 20%, 30%, 36%); verify exact SSF/FY rules with your accountant or IRD Nepal.
        </p>
      </div>
    </div>
  );
};

const NepalHub: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [tab, setTab] = useState<NepalTab>('land');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            Nepal Utilities Hub
          </h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Land area converter (Ropani/Bigha), Romanized Nepali Unicode typing, Loan EMI &amp; Nepal Income Tax estimator.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#fff1ee] text-[#ff3b1f] font-mono-meta text-[11px] font-semibold uppercase">
          Made for Nepal
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'land', label: 'Land Converter (Ropani/Bigha)' },
          { id: 'typing', label: 'Romanized Nepali Typing' },
          { id: 'finance', label: 'EMI & Tax Estimator' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as NepalTab)}
            className={`px-5 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              tab === item.id
                ? 'bg-[#ff3b1f] text-white border-[#ff3b1f]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#ff3b1f] hover:text-[#ff3b1f]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'land' && <LandConverter onNotice={onNotice} />}
      {tab === 'typing' && <NepaliTyping onNotice={onNotice} />}
      {tab === 'finance' && <FinanceTools />}
    </div>
  );
};

export default NepalHub;
