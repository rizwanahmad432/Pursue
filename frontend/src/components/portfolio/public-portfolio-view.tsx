'use client';

import React from 'react';
import {
  ExternalLink,
  Globe,
  GraduationCap,
  Briefcase,
  BookOpen,
  Code2,
  Calendar,
  Sparkles,
  User,
  Mail,
} from 'lucide-react';
import type { PublicPortfolioData } from '@/lib/portfolio-api';

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.79v8.37H6.46v-8.37M7.86 6.37a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24" />
    </svg>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function formatDate(date: string | Date | null | undefined): string {
  if (!date) return 'Present';
  const d = new Date(date);
  if (isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

interface PublicPortfolioViewProps {
  data: PublicPortfolioData;
  activeTheme?: 'Modern' | 'Classic' | string;
}

export function PublicPortfolioView({
  data,
  activeTheme = 'Modern',
}: PublicPortfolioViewProps) {
  const profile = data.profile;
  const isClassic =
    (activeTheme || data.selectedPortfolioTheme?.name || '').toLowerCase() === 'classic';

  const education = profile?.education || [];
  const experience = profile?.experience || [];
  const projects = profile?.projects || [];
  const publications = profile?.publications || [];
  const skills = profile?.skills || [];

  return (
    <div
      className={`w-full min-h-screen ${
        isClassic
          ? 'bg-[#fbfbf9] text-[#1c1917] font-serif'
          : 'bg-[#f8fafc] text-slate-900 font-sans'
      } transition-colors duration-200`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* ─── Hero Section ────────────────────────────────────────────── */}
        <header
          className={`p-8 sm:p-11 rounded-3xl ${
            isClassic
              ? 'bg-white border border-[#e7e5e4] shadow-sm'
              : 'bg-white border border-slate-200/90 shadow-md shadow-slate-900/5'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-7 text-center sm:text-left">
            {/* Avatar */}
            <div
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-2xl overflow-hidden shrink-0 border-4 ${
                isClassic
                  ? 'border-[#f5f5f4] shadow-md'
                  : 'border-white shadow-xl ring-2 ring-indigo-500/20'
              } bg-gradient-to-br from-indigo-50 to-slate-100 flex items-center justify-center`}
            >
              {profile?.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.photoUrl}
                  alt={data.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User
                  className={`w-16 h-16 ${
                    isClassic ? 'text-stone-400' : 'text-indigo-400'
                  }`}
                />
              )}
            </div>

            {/* Identity Info */}
            <div className="flex-1 space-y-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <h1
                    className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
                      isClassic ? 'font-serif text-[#1c1917]' : 'text-slate-900'
                    }`}
                  >
                    {data.name}
                  </h1>
                  {data.isPortfolioPublished && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-sans shadow-2xs">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Verified Scholar</span>
                    </span>
                  )}
                </div>

                {profile?.headline && (
                  <p
                    className={`text-base sm:text-lg font-semibold leading-relaxed ${
                      isClassic ? 'text-stone-700 italic' : 'text-indigo-600'
                    }`}
                  >
                    {profile.headline}
                  </p>
                )}

                <div
                  className={`flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs font-sans ${
                    isClassic ? 'text-stone-500' : 'text-slate-500'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg text-slate-700 font-medium">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{data.email}</span>
                  </span>
                  {data.portfolioSlug && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs bg-slate-100 border border-slate-200/80 px-2.5 py-1 rounded-lg text-slate-700 font-semibold">
                      @{data.portfolioSlug}
                    </span>
                  )}
                </div>
              </div>

              {/* Bio */}
              {profile?.bio && (
                <p
                  className={`text-xs sm:text-sm leading-relaxed max-w-2xl pt-1 ${
                    isClassic ? 'text-stone-700 font-serif' : 'text-slate-600 font-sans'
                  }`}
                >
                  {profile.bio}
                </p>
              )}

              {/* Social / External Links */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
                {profile?.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold font-sans transition-all ${
                      isClassic
                        ? 'border border-[#d6d3d1] text-stone-700 hover:bg-stone-50'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600 shadow-2xs'
                    }`}
                  >
                    <LinkedinIcon className="w-3.5 h-3.5 text-[#0A66C2]" />
                    <span>LinkedIn</span>
                  </a>
                )}

                {profile?.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold font-sans transition-all ${
                      isClassic
                        ? 'border border-[#d6d3d1] text-stone-700 hover:bg-stone-50'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 shadow-2xs'
                    }`}
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                )}

                {profile?.websiteUrl && (
                  <a
                    href={profile.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold font-sans transition-all ${
                      isClassic
                        ? 'border border-[#d6d3d1] text-stone-700 hover:bg-stone-50'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600 shadow-2xs'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Lab / Website</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ─── Experience Section ───────────────────────────────────────── */}
        {experience.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
              <Briefcase
                className={`w-5 h-5 ${isClassic ? 'text-stone-700' : 'text-indigo-600'}`}
              />
              <h2
                className={`text-lg font-bold tracking-tight ${
                  isClassic ? 'font-serif text-[#1c1917]' : 'text-slate-900 font-sans'
                }`}
              >
                Research &amp; Professional Experience
              </h2>
            </div>

            <div className="space-y-4">
              {experience.map((exp) => (
                <div
                  key={exp.id}
                  className={`p-6 sm:p-7 rounded-2xl ${
                    isClassic
                      ? 'bg-white border border-[#e7e5e4] shadow-sm'
                      : 'bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300/60 transition-all duration-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1">
                    <h3
                      className={`text-base sm:text-lg font-bold ${
                        isClassic ? 'font-serif text-[#1c1917]' : 'text-slate-900 font-sans'
                      }`}
                    >
                      {exp.role}
                    </h3>
                    <span className="text-xs font-semibold font-sans text-slate-500 shrink-0 flex items-center gap-1.5 bg-slate-50 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {formatDate(exp.startDate)} – {formatDate(exp.endDate)}
                      </span>
                    </span>
                  </div>

                  <p
                    className={`text-xs font-semibold mb-2.5 font-sans ${
                      isClassic ? 'text-stone-600' : 'text-indigo-600'
                    }`}
                  >
                    {exp.company}
                  </p>

                  {exp.description && (
                    <p
                      className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                        isClassic ? 'text-stone-700 font-serif' : 'text-slate-600 font-sans'
                      }`}
                    >
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Publications Section ─────────────────────────────────────── */}
        {publications.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
              <BookOpen
                className={`w-5 h-5 ${isClassic ? 'text-stone-700' : 'text-indigo-600'}`}
              />
              <h2
                className={`text-lg font-bold tracking-tight ${
                  isClassic ? 'font-serif text-[#1c1917]' : 'text-slate-900 font-sans'
                }`}
              >
                Featured Publications &amp; Preprints
              </h2>
            </div>

            <div className="space-y-3">
              {publications.map((pub) => (
                <div
                  key={pub.id}
                  className={`p-5 sm:p-6 rounded-2xl ${
                    isClassic
                      ? 'bg-white border border-[#e7e5e4] shadow-sm'
                      : 'bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-indigo-300/60 transition-all duration-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3
                        className={`text-sm sm:text-base font-bold leading-snug ${
                          isClassic
                            ? 'font-serif text-[#1c1917]'
                            : 'text-slate-900 font-sans'
                        }`}
                      >
                        &ldquo;{pub.title}&rdquo;
                      </h3>
                      <p className="text-xs text-slate-500 font-sans">
                        {pub.venue && <span className="font-semibold text-slate-700">{pub.venue}</span>}
                        {pub.venue && pub.year && <span> &bull; </span>}
                        {pub.year && <span>{pub.year}</span>}
                      </p>
                    </div>

                    {pub.link && (
                      <a
                        href={pub.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50/70 border border-indigo-200/70 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 hover:text-indigo-900 transition-colors shrink-0 font-sans"
                      >
                        <span>Paper</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Projects & Systems ───────────────────────────────────────── */}
        {projects.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
              <Code2
                className={`w-5 h-5 ${isClassic ? 'text-stone-700' : 'text-indigo-600'}`}
              />
              <h2
                className={`text-lg font-bold tracking-tight ${
                  isClassic ? 'font-serif text-[#1c1917]' : 'text-slate-900 font-sans'
                }`}
              >
                Systems &amp; Open Source Projects
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className={`p-6 rounded-2xl flex flex-col justify-between ${
                    isClassic
                      ? 'bg-white border border-[#e7e5e4] shadow-sm'
                      : 'bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-indigo-300/60 transition-all duration-200'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`text-sm sm:text-base font-bold ${
                          isClassic
                            ? 'font-serif text-[#1c1917]'
                            : 'text-slate-900 font-sans'
                        }`}
                      >
                        {proj.title}
                      </h3>
                      {proj.projectUrl && (
                        <a
                          href={proj.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors shrink-0"
                          title="View Project"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    {proj.description && (
                      <p
                        className={`text-xs leading-relaxed ${
                          isClassic
                            ? 'text-stone-700 font-serif'
                            : 'text-slate-600 font-sans'
                        }`}
                      >
                        {proj.description}
                      </p>
                    )}
                  </div>

                  {proj.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-4">
                      {proj.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-semibold font-sans px-2.5 py-0.5 rounded-lg bg-slate-100/90 border border-slate-200/60 text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Education Section ────────────────────────────────────────── */}
        {education.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
              <GraduationCap
                className={`w-5 h-5 ${isClassic ? 'text-stone-700' : 'text-indigo-600'}`}
              />
              <h2
                className={`text-lg font-bold tracking-tight ${
                  isClassic ? 'font-serif text-[#1c1917]' : 'text-slate-900 font-sans'
                }`}
              >
                Academic Education
              </h2>
            </div>

            <div className="space-y-4">
              {education.map((edu) => (
                <div
                  key={edu.id}
                  className={`p-6 rounded-2xl ${
                    isClassic
                      ? 'bg-white border border-[#e7e5e4] shadow-xs'
                      : 'bg-white border border-slate-200/80 shadow-xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1">
                    <h3
                      className={`text-base font-bold ${
                        isClassic ? 'font-serif text-[#1c1917]' : 'text-slate-900 font-sans'
                      }`}
                    >
                      {edu.degree}
                      {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                    </h3>
                    <span className="text-xs font-medium font-sans text-slate-500 shrink-0">
                      {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
                    </span>
                  </div>

                  <p
                    className={`text-xs font-semibold mb-2 font-sans ${
                      isClassic ? 'text-stone-600' : 'text-indigo-600'
                    }`}
                  >
                    {edu.institution}
                  </p>

                  {edu.description && (
                    <p
                      className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                        isClassic ? 'text-stone-700 font-serif' : 'text-slate-600 font-sans'
                      }`}
                    >
                      {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── Core Skills Cloud ────────────────────────────────────────── */}
        {skills.length > 0 && (
          <section
            className={`p-6 rounded-2xl ${
              isClassic
                ? 'bg-white border border-[#e7e5e4] shadow-xs'
                : 'bg-white border border-slate-200/80 shadow-xs'
            }`}
          >
            <h3
              className={`text-xs font-bold uppercase tracking-wider mb-3 font-sans ${
                isClassic ? 'text-stone-500' : 'text-slate-500'
              }`}
            >
              Core Methodologies &amp; Technical Capabilities
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className={`text-xs font-semibold font-sans px-3 py-1 rounded-xl transition-all ${
                    isClassic
                      ? 'border border-[#d6d3d1] bg-stone-50 text-stone-800'
                      : 'border border-indigo-100 bg-indigo-50/70 text-indigo-700'
                  }`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="pt-6 pb-12 text-center text-xs text-slate-400 font-sans">
          <span>Curated with Pursue &bull; Academic Portfolio &amp; CV Studio</span>
        </footer>
      </div>
    </div>
  );
}
