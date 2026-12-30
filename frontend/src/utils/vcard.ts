import { PROFILE } from '../data/portfolioData';

function escapeVCard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function buildVCard(): string {
  const [firstName, lastName] = PROFILE.name.split(' ');
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(lastName || '')};${escapeVCard(firstName || '')};;;`,
    `FN:${escapeVCard(PROFILE.name)}`,
    `NICKNAME:Dipen`,
    `TITLE:${escapeVCard(PROFILE.role)}`,
    'ORG:Smart Data Solution Pvt Ltd',
    `TEL;TYPE=CELL,VOICE:${PROFILE.phone.replace(/[^+\d]/g, '')}`,
    `EMAIL;TYPE=INTERNET,WORK:${PROFILE.email}`,
    `URL:https://dipendratamang.com.np`,
    `URL;TYPE=LinkedIn:${PROFILE.linkedin}`,
    `URL;TYPE=GitHub:${PROFILE.github}`,
    `ADR;TYPE=WORK:;;Kathmandu;Bagmati;;Nepal`,
    `NOTE:${escapeVCard(PROFILE.role + ' — portfolio: https://dipendratamang.com.np')}`,
    'END:VCARD',
  ].join('\r\n');
}

export function downloadVCard() {
  const blob = new Blob([buildVCard()], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Dipendra-Tamang-Dipen.vcf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function shareLinks() {
  const origin = 'https://dipendratamang.com.np';
  const text = `${PROFILE.name} (Dipen) — ${PROFILE.role}`;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n${origin}`)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(origin)}&text=${encodeURIComponent(text)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(origin)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(origin)}`,
    mailto: `mailto:?subject=${encodeURIComponent('Dipendra Tamang (Dipen) — Portfolio')}&body=${encodeURIComponent(`${text}\n${origin}`)}`,
    whatsappDirect: `https://wa.me/977${PROFILE.phone.replace(/[^\d]/g, '').slice(-10)}`,
  };
}
