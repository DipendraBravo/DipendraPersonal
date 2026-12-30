import React from 'react';
import { Link } from 'react-router-dom';
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData';
import { useSeo } from '../hooks/useSeo';
import { useJsonLd } from '../hooks/useJsonLd';
import { downloadVCard } from '../utils/vcard';

const CvPage: React.FC = () => {
  useSeo({
    title: 'Dipendra Tamang (Dipen) CV / Resume — Lead Monitoring Engineer (Java & SRE)',
    description:
      'Online CV of Dipendra Tamang (Dipen) — Lead Monitoring Engineer (Java), Observability & SRE in Kathmandu, Nepal. Experience, skills, certifications and education. Print or save as PDF.',
    path: '/cv',
    keywords: 'Dipendra Tamang CV, Dipen resume, Java SRE resume Nepal, Monitoring Engineer CV, Dipendra Tamang resume',
  });

  useJsonLd('cv-person', {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    alternateName: ['Dipen', 'Dipen Tamang', 'Dipendra'],
    jobTitle: PROFILE.role,
    email: PROFILE.email,
    telephone: PROFILE.phone,
    url: 'https://dipendratamang.com.np/cv',
    sameAs: [PROFILE.linkedin, PROFILE.github],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Kathmandu',
      addressRegion: 'Bagmati',
      addressCountry: 'NP',
    },
    worksFor: { '@type': 'Organization', name: 'Smart Data Solution Pvt Ltd' },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'National College of Computer Studies, Tribhuvan University',
    },
    knowsAbout: SKILL_GROUPS.flatMap((g) => g.items),
  });

  return (
    <div className="page-enter max-w-4xl mx-auto py-6 sm:py-10 space-y-6">
      {/* Toolbar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono-meta font-semibold uppercase tracking-[0.08em] text-[#1f4eff] hover:underline"
        >
          ← Back to Portfolio
        </Link>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-cobalt px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer"
          >
            Print / Save as PDF
          </button>
          <a
            href={PROFILE.cvUrl}
            download={PROFILE.cvFileName}
            className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase"
          >
            Download PDF CV
          </a>
          <button
            type="button"
            onClick={downloadVCard}
            className="btn-ghost-studio px-5 py-2.5 text-xs font-mono-meta uppercase cursor-pointer"
          >
            Save Contact (.vcf)
          </button>
        </div>
      </div>

      {/* Printable CV sheet */}
      <div className="cv-sheet bg-white border border-[#e2e2da] rounded-2xl p-7 sm:p-11 space-y-8 text-[#111111]">
        <header className="space-y-3 border-b-2 border-[#111111] pb-6">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#1f4eff] font-semibold">
            Curriculum Vitae
          </p>
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-[-0.03em] leading-none">
            {PROFILE.name}
            <span className="text-[#ff3b1f]">.</span>
          </h1>
          <p className="font-display text-lg sm:text-xl font-semibold text-[#333330]">{PROFILE.role}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm font-mono-meta text-[#5a5a55]">
            <span>{PROFILE.location}</span>
            <a href={`mailto:${PROFILE.email}`} className="hover:text-[#1f4eff]">
              {PROFILE.email}
            </a>
            <a href={`tel:${PROFILE.phone}`} className="hover:text-[#1f4eff]">
              {PROFILE.phone}
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="hover:text-[#1f4eff]">
              LinkedIn ↗
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hover:text-[#1f4eff]">
              GitHub ↗
            </a>
            <span>dipendratamang.com.np</span>
          </div>
        </header>

        <section className="space-y-2">
          <h2 className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
            Profile
          </h2>
          <p className="text-sm leading-relaxed text-[#333330]">{PROFILE.about}</p>
        </section>

        <section className="space-y-4">
          <h2 className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
            Experience
          </h2>
          {EXPERIENCES.map((exp) => (
            <div key={`${exp.company}-${exp.period}`} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <h3 className="font-display text-base sm:text-lg font-bold">
                  {exp.role} <span className="font-normal text-[#5a5a55]">· {exp.company}</span>
                </h3>
                <span className="text-[11px] font-mono-meta font-semibold text-[#5a5a55] whitespace-nowrap">
                  {exp.period}
                </span>
              </div>
              <p className="text-[11px] font-mono-meta text-[#888880]">{exp.location}</p>
              <ul className="space-y-1 pt-1">
                {exp.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-[13px] leading-relaxed text-[#333330]">
                    <span className="text-[#1f4eff] font-bold">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
            Technical Skills
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {SKILL_GROUPS.map((group) => (
              <div key={group.title} className="text-[13px] leading-relaxed">
                <span className="font-semibold">{group.title}: </span>
                <span className="text-[#333330]">{group.items.join(', ')}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
            Projects &amp; Free Utilities
          </h2>
          <ul className="space-y-2">
            {PROJECTS.map((p) => (
              <li key={p.title} className="text-[13px] leading-relaxed text-[#333330]">
                <span className="font-semibold text-[#111111]">{p.title}</span>{' '}
                <span className="font-mono-meta text-[11px] text-[#888880]">
                  ({p.category}, {p.year})
                </span>{' '}
                — {p.description}
              </li>
            ))}
          </ul>
        </section>

        <div className="grid sm:grid-cols-2 gap-6">
          <section className="space-y-2.5">
            <h2 className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
              Certifications
            </h2>
            <ul className="space-y-2">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert.title} className="text-[13px] leading-snug">
                  <span className="font-semibold">{cert.title}</span>
                  <span className="block text-[11px] font-mono-meta text-[#5a5a55]">{cert.issuer}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1f4eff]">
              Education
            </h2>
            <ul className="space-y-2.5">
              {EDUCATION.map((edu) => (
                <li key={edu.degree} className="text-[13px] leading-snug">
                  <span className="font-semibold">{edu.degree}</span>
                  <span className="block text-[#333330]">{edu.institution}</span>
                  <span className="block text-[11px] font-mono-meta text-[#5a5a55]">
                    {edu.period} · {edu.score}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <p className="no-print text-[11px] font-mono-meta text-[#888880] text-center">
        Tip: Use your browser&apos;s Print dialog and choose &ldquo;Save as PDF&rdquo; to export this CV.
      </p>
    </div>
  );
};

export default CvPage;
