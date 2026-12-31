import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData';
import ScrollReveal from '../components/Effects/ScrollReveal';
import IncidentSimulator from '../components/Effects/IncidentSimulator';
import { useSeo } from '../hooks/useSeo';
import { useJsonLd } from '../hooks/useJsonLd';
import { NOTES } from '../data/notes';
import { downloadVCard } from '../utils/vcard';

const FAQS = [
  {
    q: 'Who is Dipendra Tamang (Dipen)?',
    a: 'Dipendra Tamang, also known as Dipen or Dipen Tamang, is a Lead Monitoring Engineer (Java) and Site Reliability Engineer from Kathmandu, Nepal. He works on production monitoring, incident response, root cause analysis, and observability for US healthcare platforms at Smart Data Solution.',
  },
  {
    q: 'What does Dipendra Tamang do?',
    a: 'Dipendra leads production monitoring and incident response for Java systems, builds Grafana dashboards, investigates issues using Graylog, Dynatrace and Observium, and ships permanent Java fixes. He also builds free, privacy-first browser utilities.',
  },
  {
    q: 'What are Dipendra Tamang’s main skills?',
    a: 'Java, Spring Boot, Micronaut, PostgreSQL, observability tools (Grafana, Graylog, Dynatrace, Observium), incident management, root cause analysis, Linux, and React with TypeScript.',
  },
  {
    q: 'Is Dipen available for Java or SRE roles?',
    a: 'Yes. Dipendra is open to discussing Java engineering, observability and SRE opportunities. You can reach him by email at dipendraistamang@gmail.com or through LinkedIn.',
  },
  {
    q: 'What free tools does dipendratamang.com.np offer?',
    a: 'Free browser tools include PDF to Word converter, PDF toolkit (merge, split, organize and rotate, watermark and page numbers, PDF to images, images to PDF), image compressor with KB target, passport photo maker with A4 print sheets and EXIF-stripping bulk image converter, screenshot beautifier, QR code generator, Nepali date converter (BS to AD and AD to BS), Nepal Hub (land area converter, Romanized Nepali typing, loan EMI and income tax estimator), a 12-in-1 developer toolbox (JSON, YAML, Base64, password, hash, diff checker, JWT decoder, regex tester, cron explainer, word counter, unit converter, case converter), and a free AI Copilot chat.',
  },
];

const MARQUEE_ITEMS = [
  'JAVA 17',
  'SPRING BOOT',
  'MICRONAUT',
  'GRAFANA',
  'GRAYLOG',
  'DYNATRACE',
  'OBSERVIUM',
  'POSTGRESQL',
  'LINUX',
  'AWS CLOUD',
  'CLEAN ARCHITECTURE',
  'MQTT & AES',
];

const HomePage: React.FC = () => {
  useSeo({
    title: 'Dipendra Tamang (Dipen) | Lead Java Monitoring & SRE Engineer, Nepal',
    description:
      'Dipendra Tamang (Dipen) — Lead Monitoring Engineer (Java), Observability & SRE in Kathmandu, Nepal. Explore experience, skills, CV and free browser tools: PDF Toolkit, Photo Studio, Image Compressor, QR Generator, Nepali Date, Nepal Hub, Dev Toolbox & AI Copilot Chat.',
    path: '/',
  });

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showCvPreview, setShowCvPreview] = useState(false);
  const [selectedExp, setSelectedExp] = useState(0);
  const [activeSkillGroup, setActiveSkillGroup] = useState<string>('All');
  const [nepalTime, setNepalTime] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  useJsonLd('home-faq', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Hello Dipen — message from ${contactName || 'your website'}`);
    const body = encodeURIComponent(
      `${contactMessage}\n\n—\n${contactName || 'Visitor'}${contactEmail ? `\n${contactEmail}` : ''}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  useEffect(() => {
    const updateClock = () => {
      try {
        setNepalTime(
          new Date().toLocaleTimeString('en-US', {
            timeZone: 'Asia/Kathmandu',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          })
        );
      } catch {
        setNepalTime('NPT');
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const currentExp = EXPERIENCES[selectedExp];
  const visibleSkillGroups =
    activeSkillGroup === 'All'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.title === activeSkillGroup);

  return (
    <div className="page-enter space-y-16 sm:space-y-24 pb-8">
      {/* ======================= BENTO HERO GRID ======================= */}
      <section className="grid lg:grid-cols-12 gap-5">
        {/* Main Hero White Card */}
        <div className="lg:col-span-8 bento-card p-7 sm:p-11 flex flex-col justify-between gap-8 hero-pop d1">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eef2ff] text-[#1f4eff] text-xs font-mono-meta font-semibold uppercase tracking-[0.06em]">
                <span className="h-2 w-2 rounded-full bg-[#1f4eff] animate-pulse" />
                Lead Monitoring Engineer · Java
              </span>
              <span className="text-xs font-mono-meta text-[#888880]">
                Kathmandu, Nepal {nepalTime ? `· ${nepalTime} NPT` : ''}
              </span>
            </div>

            <h1 className="font-display font-bold text-5xl sm:text-7xl xl:text-[5.25rem] leading-[0.94] tracking-[-0.04em] text-[#111111]">
              DIPENDRA
              <br />
              TAMANG<span className="text-[#ff3b1f]">.</span>
            </h1>

            <p className="text-base sm:text-xl text-[#5a5a55] max-w-xl leading-relaxed font-medium">
              {PROFILE.intro}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={PROFILE.cvUrl}
              download={PROFILE.cvFileName}
              className="btn-cobalt px-7 py-3.5 text-sm"
            >
              Download CV (PDF) ↓
            </a>
            <button
              type="button"
              onClick={() => setShowCvPreview(true)}
              className="btn-ghost-studio px-6 py-3.5 text-sm cursor-pointer"
            >
              Preview CV
            </button>
            <button
              type="button"
              onClick={downloadVCard}
              className="btn-ghost-studio px-6 py-3.5 text-sm cursor-pointer"
              title="Save Dipendra (Dipen) to your phone or computer contacts"
            >
              Save Contact (.vcf)
            </button>
            <Link
              to="/cv"
              className="text-sm font-semibold text-[#111111] hover:text-[#1f4eff] px-3 py-2 transition-colors"
            >
              Online CV
            </Link>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-[#111111] hover:text-[#1f4eff] px-3 py-2 transition-colors"
            >
              LinkedIn ↗
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-[#111111] hover:text-[#1f4eff] px-3 py-2 transition-colors"
            >
              GitHub ↗
            </a>
          </div>
        </div>

        {/* Right Electric Cobalt Identity Card */}
        <div className="lg:col-span-4 bento-cobalt p-7 sm:p-8 flex flex-col justify-between gap-8 hero-pop d2">
          <div className="flex items-start justify-between">
            <span className="font-mono-meta text-xs uppercase tracking-[0.14em] text-white/80">
              Current Role
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-mono-meta font-semibold">
              2025 – NOW
            </span>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Smart Data Solution
            </h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Leading production monitoring, RCA, Grafana observability &amp; AI-assisted SRE initiatives for US healthcare platforms.
            </p>
          </div>

          <div className="pt-4 border-t border-white/20 flex items-center justify-between text-xs font-mono-meta">
            <span>AWS Cloud Certified</span>
            <span className="text-white/80">Java · SRE</span>
          </div>
        </div>

        {/* Bottom Row: Black Stats Card */}
        <div className="lg:col-span-4 bento-black p-7 flex flex-col justify-between gap-6 hero-pop d3">
          <div className="font-mono-meta text-xs uppercase tracking-[0.14em] text-white/60">
            By The Numbers
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="font-display text-5xl font-bold text-white">4+</div>
              <div className="text-xs font-mono-meta text-white/65 mt-1">Years Exp.</div>
            </div>
            <div>
              <div className="font-display text-5xl font-bold text-[#ff3b1f]">5</div>
              <div className="text-xs font-mono-meta text-white/65 mt-1">Companies</div>
            </div>
            <div>
              <div className="font-display text-5xl font-bold text-[#6f90ff]">3</div>
              <div className="text-xs font-mono-meta text-white/65 mt-1">Certifications</div>
            </div>
            <div>
              <div className="font-display text-5xl font-bold text-white">3.56</div>
              <div className="text-xs font-mono-meta text-white/65 mt-1">BIM CGPA</div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Swiss Signal Red PDF → Word Featured Card */}
        <Link
          to="/utilities/pdf-to-word"
          className="lg:col-span-4 bento-red p-7 flex flex-col justify-between gap-6 group hero-pop d3"
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-mono-meta font-semibold uppercase tracking-[0.08em]">
              Free Utility · No Signup
            </span>
            <span className="h-10 w-10 rounded-full bg-white text-[#ff3b1f] flex items-center justify-center font-bold text-xl transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
              ↗
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              PDF to Word (.docx)
            </h2>
            <p className="text-sm text-white/90 leading-relaxed">
              Convert any PDF into a formatted Word document directly inside your browser. Private, instant &amp; 100% free.
            </p>
          </div>

          <div className="font-mono-meta text-xs uppercase tracking-[0.12em] font-semibold">
            Open Converter →
          </div>
        </Link>

        {/* Bottom Row: Free AI Copilot Chat Card */}
        <Link
          to="/utilities/ai-chat"
          className="lg:col-span-4 bento-cobalt p-7 flex flex-col justify-between gap-6 group hero-pop d4"
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-mono-meta font-semibold uppercase tracking-[0.08em]">
              Free AI Copilot · No Signup
            </span>
            <span className="h-10 w-10 rounded-full bg-white text-[#1f4eff] flex items-center justify-center font-bold text-xl transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
              ↗
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Chat with Dipendra AI
            </h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Ask a free AI model about Dipendra (Dipen), his Java/SRE career, skills, projects, or anything else — right in your browser.
            </p>
          </div>

          <div className="font-mono-meta text-xs uppercase tracking-[0.12em] font-semibold">
            Open AI Chat →
          </div>
        </Link>

        {/* Bottom Row: Interactive SRE Incident Simulator */}
        <div className="lg:col-span-4 hero-pop d4">
          <IncidentSimulator />
        </div>
      </section>

      {/* ======================= BOLD MARQUEE STRIP ======================= */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8 bg-[#111111] text-white py-4 overflow-hidden">
        <div className="marquee-track flex items-center gap-10 px-4">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="font-display font-bold text-sm sm:text-base tracking-[0.14em] whitespace-nowrap flex items-center gap-10"
            >
              <span>{item}</span>
              <span className="text-[#ff3b1f]">●</span>
            </span>
          ))}
        </div>
      </section>

      {/* ======================= 01 INTERACTIVE CAREER EXPLORER ======================= */}
      <section className="space-y-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
                01 / Experience
              </span>
              <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.03em] text-[#111111] mt-1">
                Interactive Career Story
              </h2>
            </div>
            <span className="text-xs font-mono-meta text-[#888880]">
              Click any company to explore →
            </span>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Left selector */}
          <div className="lg:col-span-5 space-y-2.5">
            {EXPERIENCES.map((exp, idx) => {
              const active = selectedExp === idx;
              return (
                <button
                  key={`${exp.company}-${exp.period}`}
                  type="button"
                  onClick={() => setSelectedExp(idx)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111] shadow-lg translate-x-1'
                      : 'bg-white text-[#111111] border-[#e2e2da] hover:border-[#1f4eff]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base sm:text-lg">
                      {exp.company}
                    </span>
                    {exp.note && (
                      <span
                        className={`text-[10px] font-mono-meta font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                          active ? 'bg-[#ff3b1f] text-white' : 'bg-[#eef2ff] text-[#1f4eff]'
                        }`}
                      >
                        {exp.note}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-xs font-mono-meta mt-1 ${
                      active ? 'text-white/75' : 'text-[#5a5a55]'
                    }`}
                  >
                    {exp.role} · {exp.period}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right story card */}
          <div className="lg:col-span-7">
            <div key={selectedExp} className="bento-card p-7 sm:p-10 space-y-6 page-enter">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-5 border-b border-[#e2e2da]">
                <div>
                  <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#1f4eff]">
                    {currentExp.period}
                  </span>
                  <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] mt-1">
                    {currentExp.role}
                  </h3>
                  <p className="text-sm font-medium text-[#5a5a55] mt-1">
                    {currentExp.company} — {currentExp.location}
                  </p>
                </div>
              </div>

              <ul className="space-y-3 text-sm sm:text-base text-[#333330] leading-relaxed">
                {currentExp.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3">
                    <span className="h-5 w-5 rounded-full bg-[#eef2ff] text-[#1f4eff] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                      →
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-[#e2e2da]">
                {currentExp.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono-meta text-xs font-medium px-3 py-1 rounded-full bg-[#f6f6f2] border border-[#e2e2da] text-[#111111]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================= 02 INTERACTIVE SKILLS BENTO ======================= */}
      <section className="space-y-8">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#ff3b1f]">
                02 / Toolkit
              </span>
              <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.03em] text-[#111111] mt-1">
                Technical Stack
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', ...SKILL_GROUPS.map((g) => g.title)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveSkillGroup(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-mono-meta font-semibold uppercase transition-all cursor-pointer border ${
                    activeSkillGroup === cat
                      ? 'bg-[#1f4eff] text-white border-[#1f4eff]'
                      : 'bg-white text-[#5a5a55] border-[#e2e2da] hover:border-[#111111] hover:text-[#111111]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleSkillGroups.map((group) => (
            <div key={group.title} className="bento-card p-6 space-y-4 page-enter">
              <h3 className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
                {group.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="px-3.5 py-1.5 rounded-full text-sm font-medium bg-[#f6f6f2] text-[#111111] border border-[#e2e2da] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors cursor-default"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======================= 03 PROJECTS & FREE TOOLS ======================= */}
      <section className="space-y-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
                03 / Work &amp; Free Utilities
              </span>
              <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.03em] text-[#111111] mt-1">
                Built &amp; Shipped
              </h2>
            </div>
            <Link to="/utilities/pdf-to-word" className="btn-ink px-5 py-2.5 text-xs font-mono-meta uppercase">
              Open Free Tools →
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 gap-5">
          {PROJECTS.map((project, idx) => (
            <ScrollReveal key={project.title} delayMs={idx * 45}>
              <div className="bento-card p-7 h-full flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono-meta font-semibold">
                    <span className="text-[#888880]">
                      {project.index} · {project.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full ${
                        project.year === 'Live'
                          ? 'bg-[#fff1ee] text-[#ff3b1f]'
                          : 'bg-[#f6f6f2] text-[#5a5a55]'
                      }`}
                    >
                      {project.year}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                    {project.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#5a5a55] leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#e2e2da] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono-meta text-[#888880]">
                    {project.tech.join(' · ')}
                  </span>

                  {project.internalRoute && (
                    <Link
                      to={project.internalRoute}
                      className="btn-cobalt px-4 py-2 text-xs font-mono-meta uppercase"
                    >
                      {project.internalLabel || 'Open'} →
                    </Link>
                  )}

                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-mono-meta font-semibold text-[#111111] hover:text-[#1f4eff] transition-colors"
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ======================= ENGINEERING NOTES ======================= */}
      <section className="space-y-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#ff3b1f]">
                Notes / Engineering
              </span>
              <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.03em] text-[#111111] mt-1">
                Writing &amp; Lessons
              </h2>
              <p className="text-sm text-[#5a5a55] mt-2 max-w-xl">
                Practical notes on production incident RCA, Spring Boot observability and Grafana dashboards.
              </p>
            </div>
            <Link to="/notes" className="btn-ink px-5 py-2.5 text-xs font-mono-meta uppercase">
              All Notes →
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-5">
          {NOTES.map((note, idx) => (
            <ScrollReveal key={note.slug} delayMs={idx * 60}>
              <Link
                to={`/notes/${note.slug}`}
                className="bento-card p-6 h-full flex flex-col justify-between gap-5 group"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-meta font-semibold uppercase tracking-[0.08em]">
                    <span className="px-2.5 py-0.5 rounded-full text-white" style={{ backgroundColor: note.accent }}>
                      {note.tags[0]}
                    </span>
                    <span className="text-[#888880]">{note.readingTime}</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111111] leading-snug group-hover:text-[#1f4eff] transition-colors">
                    {note.title}
                  </h3>
                  <p className="text-sm text-[#5a5a55] leading-relaxed">{note.description}</p>
                </div>
                <span className="text-xs font-mono-meta font-semibold uppercase text-[#1f4eff]">
                  Read note →
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* ======================= 04 CERTS & EDUCATION ======================= */}
      <section className="grid lg:grid-cols-12 gap-5">
        <ScrollReveal className="lg:col-span-5">
          <div className="bento-card p-7 h-full space-y-5">
            <div>
              <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#ff3b1f]">
                04 / Certifications
              </span>
              <h2 className="font-display text-3xl font-bold text-[#111111] mt-1">
                Verified Skills
              </h2>
            </div>
            <div className="space-y-3">
              {CERTIFICATIONS.map((cert) => (
                <div key={cert.title} className="p-4 rounded-2xl bg-[#f6f6f2] border border-[#e2e2da]">
                  <div className="font-display font-bold text-[#111111]">{cert.title}</div>
                  <div className="text-xs font-mono-meta text-[#5a5a55] mt-0.5">{cert.issuer}</div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80} className="lg:col-span-7">
          <div className="bento-card p-7 h-full space-y-5">
            <div>
              <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
                05 / Education
              </span>
              <h2 className="font-display text-3xl font-bold text-[#111111] mt-1">
                Academic Background
              </h2>
            </div>
            <div className="space-y-3">
              {EDUCATION.map((edu) => (
                <div key={edu.degree} className="p-4 rounded-2xl bg-[#f6f6f2] border border-[#e2e2da]">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="font-display font-bold text-[#111111]">{edu.degree}</h3>
                    <span className="text-xs font-mono-meta text-[#5a5a55]">{edu.period}</span>
                  </div>
                  <p className="text-sm text-[#5a5a55] mt-0.5">{edu.institution}</p>
                  <p className="text-xs font-mono-meta font-semibold text-[#1f4eff] mt-1">
                    {edu.score}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ======================= 05 CONTACT BANNER ======================= */}
      <section>
        <ScrollReveal>
          <div className="bento-black p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#ff3b1f] font-semibold">
                Let&apos;s Work Together
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
                Download my CV or reach out directly.
              </h2>
              <p className="text-white/70 text-sm sm:text-base">
                Open to discussing Java engineering, observability, SRE roles, and exciting software projects.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={PROFILE.cvUrl}
                download={PROFILE.cvFileName}
                className="btn-cobalt px-7 py-3.5 text-sm"
              >
                Download CV ↓
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-6 py-3.5 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
              >
                {copiedEmail ? '✓ Email Copied!' : PROFILE.email}
              </button>
              <a
                href={`tel:${PROFILE.phone}`}
                className="px-6 py-3.5 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition"
              >
                {PROFILE.phone}
              </a>
              <button
                type="button"
                onClick={downloadVCard}
                className="px-6 py-3.5 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer"
              >
                Save Contact (.vcf)
              </button>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ======================= 06 FAQ ======================= */}
      <section className="space-y-6">
        <ScrollReveal>
          <div>
            <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
              06 / FAQ
            </span>
            <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.03em] text-[#111111] mt-1">
              Frequently Asked Questions
            </h2>
          </div>
        </ScrollReveal>
        <div className="space-y-2.5">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-[#e2e2da] bg-white px-5 py-4 open:border-[#1f4eff]/40"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-3 font-display font-semibold text-base sm:text-lg text-[#111111]">
                <span>{faq.q}</span>
                <span className="text-[#1f4eff] text-xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="text-sm sm:text-base text-[#5a5a55] leading-relaxed mt-3">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ======================= 07 QUICK MESSAGE ======================= */}
      <section className="space-y-6">
        <ScrollReveal>
          <div className="bento-card p-7 sm:p-10 grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-3">
              <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#ff3b1f]">
                07 / Quick Message
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111111] leading-tight">
                Send a message from your email app.
              </h2>
              <p className="text-sm sm:text-base text-[#5a5a55] leading-relaxed">
                No backend, no tracking, no forms stored anywhere. This opens your default email app with
                everything pre-filled so you stay in control.
              </p>
              <div className="text-xs font-mono-meta text-[#888880] space-y-1 pt-1">
                <div>Email: {PROFILE.email}</div>
                <div>Phone: {PROFILE.phone}</div>
                <div>Based in {PROFILE.location}</div>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="lg:col-span-7 space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                    Your email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-xs font-mono-meta font-semibold uppercase text-[#5a5a55] mb-1">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Tell me about the role, project or question…"
                  className="w-full rounded-xl border border-[#d6d6ce] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#1f4eff] focus:outline-none resize-y"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={!contactMessage.trim()}
                  className="btn-cobalt px-6 py-3 text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Open Email Draft →
                </button>
                <span className="text-[11px] font-mono-meta text-[#888880]">
                  Opens your mail app — nothing is sent to a server.
                </span>
              </div>
            </form>
          </div>
        </ScrollReveal>
      </section>

      {/* ======================= CV PREVIEW MODAL ======================= */}
      {showCvPreview && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCvPreview(false)}
        >
          <div
            className="w-full max-w-4xl h-[86vh] bg-white rounded-2xl border border-[#e2e2da] shadow-2xl flex flex-col overflow-hidden page-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e2e2da] bg-[#f6f6f2]">
              <span className="font-display font-bold text-[#111111]">
                {PROFILE.name} — CV Preview
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href={PROFILE.cvUrl}
                  download={PROFILE.cvFileName}
                  className="btn-cobalt px-4 py-1.5 text-xs font-mono-meta uppercase"
                >
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setShowCvPreview(false)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-mono-meta font-semibold bg-white border border-[#c8c8be] text-[#111111] hover:bg-[#e2e2da] cursor-pointer"
                >
                  Close ✕
                </button>
              </div>
            </div>
            <iframe src={PROFILE.cvUrl} title="Dipendra Tamang CV" className="w-full flex-grow bg-white" />
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
