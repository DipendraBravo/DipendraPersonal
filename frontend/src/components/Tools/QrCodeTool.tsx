import React, { useEffect, useState } from 'react';

type QrMode = 'text' | 'email' | 'phone' | 'sms' | 'wifi';
type EcLevel = 'L' | 'M' | 'Q' | 'H';

const MODES: Array<{ id: QrMode; label: string }> = [
  { id: 'text', label: 'Text / URL' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'sms', label: 'SMS' },
  { id: 'wifi', label: 'WiFi' },
];

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function buildPayload(
  mode: QrMode,
  fields: { text: string; email: string; subject: string; body: string; phone: string; sms: string; ssid: string; password: string; security: string; hidden: boolean }
): string {
  switch (mode) {
    case 'email': {
      const e = fields.email.trim();
      if (!e) return '';
      const params = new URLSearchParams();
      if (fields.subject.trim()) params.set('subject', fields.subject.trim());
      if (fields.body.trim()) params.set('body', fields.body.trim());
      const qs = params.toString();
      return `mailto:${e}${qs ? `?${qs}` : ''}`;
    }
    case 'phone':
      return fields.phone.trim() ? `tel:${fields.phone.trim()}` : '';
    case 'sms':
      return fields.phone.trim()
        ? `SMSTO:${fields.phone.trim()}:${fields.sms.trim()}`
        : '';
    case 'wifi': {
      const ssid = fields.ssid.trim();
      if (!ssid) return '';
      const security = fields.security === 'nopass' ? 'nopass' : fields.security;
      const passPart = security === 'nopass' ? '' : `P:${escapeWifi(fields.password)};`;
      return `WIFI:T:${security};S:${escapeWifi(ssid)};${passPart}${fields.hidden ? 'H:true;' : ''};`;
    }
    default:
      return fields.text.trim();
  }
}

const QrCodeTool: React.FC<{ onNotice: (msg: string) => void }> = ({ onNotice }) => {
  const [mode, setMode] = useState<QrMode>('text');
  const [text, setText] = useState('https://dipendratamang.com.np');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [phone, setPhone] = useState('');
  const [sms, setSms] = useState('');
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [security, setSecurity] = useState('WPA');
  const [hidden, setHidden] = useState(false);

  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [ecLevel, setEcLevel] = useState<EcLevel>('M');
  const [dark, setDark] = useState('#111111');
  const [light, setLight] = useState('#ffffff');

  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const payload = buildPayload(mode, {
    text,
    email,
    subject,
    body,
    phone,
    sms,
    ssid,
    password,
    security,
    hidden,
  });

  useEffect(() => {
    let cancelled = false;
    if (!payload) {
      setPngUrl('');
      setSvgMarkup('');
      setError(null);
      return;
    }
    const handle = window.setTimeout(async () => {
      setBusy(true);
      setError(null);
      try {
        const QRCode = (await import('qrcode')).default;
        const opts = {
          errorCorrectionLevel: ecLevel,
          margin,
          color: { dark, light },
        };
        const [png, svg] = await Promise.all([
          QRCode.toDataURL(payload, { ...opts, width: size }),
          QRCode.toString(payload, { ...opts, type: 'svg' }),
        ]);
        if (cancelled) return;
        setPngUrl(png);
        setSvgMarkup(svg);
      } catch (err: any) {
        if (cancelled) return;
        setError(err?.message || 'Could not generate QR code. Try shorter text.');
        setPngUrl('');
        setSvgMarkup('');
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [payload, size, margin, ecLevel, dark, light]);

  const downloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = 'qr-code.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    onNotice('Downloaded qr-code.png');
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qr-code.svg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotice('Downloaded qr-code.svg');
  };

  const inputClass =
    'w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">QR Code Generator</h2>
          <p className="text-sm text-[#5a5a55] mt-1">
            Create QR codes for links, text, email, phone, SMS or WiFi — download as PNG or SVG.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#eef2ff] text-[#1f4eff] font-mono-meta text-[11px] font-semibold uppercase">
          No tracking · Free
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-4 py-2 rounded-full text-xs font-mono-meta font-semibold uppercase border transition cursor-pointer ${
              mode === m.id
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: content + options */}
        <div className="space-y-4">
          {mode === 'text' && (
            <div className="space-y-1.5">
              <label htmlFor="qr-text" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55]">
                URL or text
              </label>
              <textarea
                id="qr-text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="https://example.com or any text"
                className={`${inputClass} resize-none`}
              />
            </div>
          )}

          {mode === 'email' && (
            <div className="space-y-3">
              <div>
                <label htmlFor="qr-email" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                  Email address
                </label>
                <input id="qr-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className={inputClass} />
              </div>
              <div>
                <label htmlFor="qr-subject" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                  Subject (optional)
                </label>
                <input id="qr-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="qr-body" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                  Body (optional)
                </label>
                <textarea id="qr-body" rows={2} value={body} onChange={(e) => setBody(e.target.value)} className={`${inputClass} resize-none`} />
              </div>
            </div>
          )}

          {(mode === 'phone' || mode === 'sms') && (
            <div className="space-y-3">
              <div>
                <label htmlFor="qr-phone" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                  Phone number
                </label>
                <input id="qr-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977 98XXXXXXXX" className={inputClass} />
              </div>
              {mode === 'sms' && (
                <div>
                  <label htmlFor="qr-sms" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    Message
                  </label>
                  <textarea id="qr-sms" rows={2} value={sms} onChange={(e) => setSms(e.target.value)} className={`${inputClass} resize-none`} />
                </div>
              )}
            </div>
          )}

          {mode === 'wifi' && (
            <div className="space-y-3">
              <div>
                <label htmlFor="qr-ssid" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                  Network name (SSID)
                </label>
                <input id="qr-ssid" value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder="MyWiFi" className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="qr-security" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    Security
                  </label>
                  <select id="qr-security" value={security} onChange={(e) => setSecurity(e.target.value)} className={inputClass}>
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Open (no password)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="qr-pass" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    Password
                  </label>
                  <input
                    id="qr-pass"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={security === 'nopass'}
                    className={`${inputClass} disabled:opacity-50`}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-mono-meta text-[#5a5a55] cursor-pointer">
                <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
                Hidden network
              </label>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-[#e2e2da]">
            <div>
              <label htmlFor="qr-size" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                PNG size
              </label>
              <select id="qr-size" value={size} onChange={(e) => setSize(Number(e.target.value))} className={inputClass}>
                <option value={256}>256 px</option>
                <option value={512}>512 px</option>
                <option value={1024}>1024 px</option>
              </select>
            </div>
            <div>
              <label htmlFor="qr-ec" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Error correction
              </label>
              <select id="qr-ec" value={ecLevel} onChange={(e) => setEcLevel(e.target.value as EcLevel)} className={inputClass}>
                <option value="L">Low (L)</option>
                <option value="M">Medium (M)</option>
                <option value="Q">Quartile (Q)</option>
                <option value="H">High (H)</option>
              </select>
            </div>
            <div>
              <label htmlFor="qr-margin" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Margin: {margin}
              </label>
              <input
                id="qr-margin"
                type="range"
                min={0}
                max={8}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full mt-3 accent-[#1f4eff]"
              />
            </div>
            <div>
              <label htmlFor="qr-dark" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Foreground
              </label>
              <input id="qr-dark" type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="h-10 w-full rounded-xl border border-[#d6d6ce] cursor-pointer bg-white" />
            </div>
            <div>
              <label htmlFor="qr-light" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                Background
              </label>
              <input id="qr-light" type="color" value={light} onChange={(e) => setLight(e.target.value)} className="h-10 w-full rounded-xl border border-[#d6d6ce] cursor-pointer bg-white" />
            </div>
          </div>
        </div>

        {/* Right: preview */}
        <div className="rounded-2xl border border-[#e2e2da] bg-[#f6f6f2] p-5 flex flex-col items-center justify-center gap-4 min-h-[320px]">
          {error && <p className="text-xs text-[#c8230b] text-center">{error}</p>}
          {pngUrl ? (
            <>
              <img
                src={pngUrl}
                alt="Generated QR code preview"
                className="w-56 h-56 sm:w-64 sm:h-64 rounded-xl border border-[#e2e2da] bg-white"
              />
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={downloadPng} className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer">
                  Download PNG
                </button>
                <button type="button" onClick={downloadSvg} className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer">
                  Download SVG
                </button>
              </div>
              <p className="text-[11px] font-mono-meta text-[#888880] text-center">
                {busy ? 'Updating…' : 'Scan to test before sharing'}
              </p>
            </>
          ) : (
            <div className="text-center text-sm text-[#888880] max-w-xs">
              {busy ? 'Generating…' : 'Enter content on the left to generate your QR code.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QrCodeTool;
