import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PROFILE } from '../../data/portfolioData';

const Navbar: React.FC = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(top > 12);
      setProgress(height > 0 ? Math.min(100, (top / height) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const isUtilities = location.pathname.startsWith('/utilities');
  const isHome = location.pathname === '/';
  const isAiChat = isUtilities && new URLSearchParams(location.search).get('tool') === 'ai-chat';

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-[#f6f6f2]/90 backdrop-blur-md border-b border-[#e2e2da]'
          : 'bg-[#f6f6f2]/70 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      {/* Crisp Cobalt scroll progress bar */}
      <div className="h-[3px] w-full bg-transparent">
        <div
          className="h-full bg-[#1f4eff] transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="group flex items-center gap-2.5 font-display font-bold text-lg tracking-tight text-[#111111]"
        >
          <img
            src="/favicon.svg"
            alt="Dipendra Tamang"
            className="h-8 w-8 rounded-lg transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
          />
          <span>
            Dipendra<span className="text-[#1f4eff]">.</span>
          </span>
        </Link>

        {/* Pill nav switcher */}
        <div className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white border border-[#e2e2da] shadow-xs">
          <Link
            to="/"
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
              isHome
                ? 'bg-[#111111] text-white'
                : 'text-[#5a5a55] hover:text-[#111111]'
            }`}
          >
            Portfolio
          </Link>
          <Link
            to="/utilities?tool=pdf-to-word"
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all flex items-center gap-1.5 ${
              isUtilities
                ? 'bg-[#ff3b1f] text-white'
                : 'text-[#5a5a55] hover:text-[#111111]'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${isUtilities ? 'bg-white' : 'bg-[#ff3b1f]'}`} />
            PDF → Word
          </Link>
          <Link
            to="/utilities?tool=image-compressor"
            className="px-4 py-1.5 rounded-full text-sm font-semibold text-[#5a5a55] hover:text-[#111111] transition-all"
          >
            Image Compressor
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Highlighted AI Chat Copilot CTA */}
          <Link
            to="/utilities?tool=ai-chat"
            aria-label="Open AI Copilot Chat"
            className={`group relative inline-flex items-center gap-2 rounded-full px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              isAiChat
                ? 'bg-[#111111] text-white shadow-lg ring-2 ring-[#1f4eff]/40'
                : 'bg-[#1f4eff] text-white shadow-[0_8px_22px_-8px_rgba(31,78,255,0.75)] hover:bg-[#163ad1] hover:-translate-y-0.5'
            }`}
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-white/75 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
              <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
            </svg>
            <span>AI Copilot</span>
            <span className="hidden lg:inline-flex px-1.5 py-0.5 rounded-full bg-white/20 text-[9px] font-mono-meta uppercase tracking-[0.08em]">
              Free
            </span>
          </Link>

          <a
            href={PROFILE.cvUrl}
            download={PROFILE.cvFileName}
            className="btn-cobalt hidden lg:inline-flex px-5 py-2 text-xs font-mono-meta uppercase tracking-[0.06em]"
          >
            Download CV ↓
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="md:hidden px-3.5 py-2 rounded-full bg-white border border-[#c8c8be] text-xs font-mono-meta font-semibold uppercase text-[#111111]"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#e2e2da] px-4 py-4 space-y-2 page-enter">
          <Link
            to="/utilities?tool=ai-chat"
            className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-white transition ${
              isAiChat
                ? 'bg-[#111111] ring-2 ring-[#1f4eff]/40'
                : 'bg-[#1f4eff] shadow-[0_8px_22px_-8px_rgba(31,78,255,0.75)]'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-white/75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              AI Copilot Chat
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-mono-meta uppercase">
              Free
            </span>
          </Link>
          <Link
            to="/"
            className="block px-4 py-2.5 rounded-xl font-semibold text-[#111111] hover:bg-[#f6f6f2]"
          >
            Portfolio
          </Link>
          <Link
            to="/utilities?tool=pdf-to-word"
            className="block px-4 py-2.5 rounded-xl font-semibold text-[#ff3b1f] hover:bg-[#fff2f0]"
          >
            PDF → Word Converter (Free)
          </Link>
          <Link
            to="/utilities?tool=image-compressor"
            className="block px-4 py-2.5 rounded-xl font-semibold text-[#111111] hover:bg-[#f6f6f2]"
          >
            Image Compressor (Free)
          </Link>
          <a
            href={PROFILE.cvUrl}
            download={PROFILE.cvFileName}
            className="btn-cobalt w-full py-2.5 text-xs font-mono-meta uppercase mt-2"
          >
            Download CV (PDF)
          </a>
        </div>
      )}
    </header>
  );
};

export default Navbar;
