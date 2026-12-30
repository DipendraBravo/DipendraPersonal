import React from 'react';
import { Link } from 'react-router-dom';
import { PROFILE } from '../../data/portfolioData';

const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-[#e2e2da] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="font-display text-2xl font-bold text-[#111111] tracking-tight">
            {PROFILE.name}<span className="text-[#1f4eff]">.</span>
          </div>
          <p className="text-sm text-[#5a5a55] mt-1">
            {PROFILE.role} · {PROFILE.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-[#5a5a55]">
          <Link to="/" className="hover:text-[#111111] transition-colors">Portfolio</Link>
          <Link to="/utilities?tool=pdf-to-word" className="text-[#ff3b1f] hover:underline">PDF → Word</Link>
          <Link to="/utilities?tool=image-compressor" className="hover:text-[#111111] transition-colors">Image Compressor</Link>
          <a href={PROFILE.cvUrl} download={PROFILE.cvFileName} className="hover:text-[#1f4eff] transition-colors">
            Download CV
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="hover:text-[#111111] transition-colors">
            LinkedIn ↗
          </a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hover:text-[#111111] transition-colors">
            GitHub ↗
          </a>
        </div>
      </div>
      <div className="border-t border-[#ecece6] py-4 bg-[#f6f6f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between gap-2 text-xs font-mono-meta text-[#888880]">
          <span>© {new Date().getFullYear()} {PROFILE.name}</span>
          <span>100% client-side free utilities · Made in Nepal</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
