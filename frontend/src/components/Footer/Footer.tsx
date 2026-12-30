import React from 'react';
import { Link } from 'react-router-dom';
import { PROFILE } from '../../data/portfolioData';
import { downloadVCard, shareLinks } from '../../utils/vcard';

const Footer: React.FC = () => {
  const share = shareLinks();
  const linkClass = 'hover:text-[#111111] transition-colors';
  return (
    <footer className="mt-20 border-t border-[#e2e2da] bg-white no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="font-display text-2xl font-bold text-[#111111] tracking-tight">
            {PROFILE.name}<span className="text-[#1f4eff]">.</span>
          </div>
          <p className="text-sm text-[#5a5a55] mt-1">
            {PROFILE.role} · {PROFILE.location}
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              type="button"
              onClick={downloadVCard}
              className="px-3 py-1 rounded-full text-[11px] font-mono-meta font-semibold uppercase border border-[#e2e2da] bg-[#f6f6f2] text-[#333330] hover:border-[#1f4eff] hover:text-[#1f4eff] transition cursor-pointer"
            >
              Save Contact (.vcf)
            </button>
            <a
              href={share.whatsappDirect}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 rounded-full text-[11px] font-mono-meta font-semibold uppercase border border-[#e2e2da] bg-[#f6f6f2] text-[#333330] hover:border-[#059669] hover:text-[#059669] transition"
            >
              WhatsApp
            </a>
            <a
              href={share.mailto}
              className="px-3 py-1 rounded-full text-[11px] font-mono-meta font-semibold uppercase border border-[#e2e2da] bg-[#f6f6f2] text-[#333330] hover:border-[#ff3b1f] hover:text-[#ff3b1f] transition"
            >
              Share by Email
            </a>
          </div>
        </div>

        <div className="flex flex-col md:items-end gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-[#5a5a55]">
            <Link to="/" className={linkClass}>Portfolio</Link>
            <Link to="/utilities/pdf-to-word" className="text-[#ff3b1f] hover:underline">Free Tools</Link>
            <Link to="/utilities/ai-chat" className="hover:text-[#1f4eff] transition-colors">AI Copilot</Link>
            <Link to="/notes" className={linkClass}>Notes</Link>
            <Link to="/cv" className={linkClass}>CV</Link>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className={linkClass}>
              LinkedIn ↗
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className={linkClass}>
              GitHub ↗
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-meta text-[#888880]">
            <a href={share.whatsapp} target="_blank" rel="noreferrer" className="hover:text-[#111111] transition-colors">
              Share on WhatsApp
            </a>
            <a href={share.linkedin} target="_blank" rel="noreferrer" className="hover:text-[#111111] transition-colors">
              Share on LinkedIn
            </a>
            <a href={share.x} target="_blank" rel="noreferrer" className="hover:text-[#111111] transition-colors">
              Share on X
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-[#ecece6] py-4 bg-[#f6f6f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between gap-2 text-xs font-mono-meta text-[#888880]">
          <span>© {new Date().getFullYear()} {PROFILE.name} (Dipen)</span>
          <span>100% client-side free utilities · Made in Nepal</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
