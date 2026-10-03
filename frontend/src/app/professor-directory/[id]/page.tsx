'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Building2,
  Globe,
  Mail,
  ExternalLink,
  BookOpen,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { AppNavbar } from '@/components/app-navbar';
import { ProfessorAvatar } from '@/components/professor-avatar';
import { CountryFlag } from '@/components/country-flag';
import { getCountryDisplay } from '@/lib/country-flags';
import { fetchProfessorById } from '@/lib/professor-api';

export default function ProfessorDetailPage() {
  const params = useParams();
  const professorId = String(params.id);

  const {
    data: professor,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['professor', professorId],
    queryFn: () => fetchProfessorById(professorId),
    enabled: Boolean(professorId),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <p className="text-sm font-semibold text-slate-500">Loading professor profile...</p>
        </div>
      </div>
    );
  }

  if (isError || !professor) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md text-center space-y-4 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Professor Not Found</h2>
          <p className="text-xs text-slate-500">
            {error?.message || 'Could not find the requested professor profile.'}
          </p>
          <Link
            href="/professor-directory"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Directory</span>
          </Link>
        </div>
      </div>
    );
  }

  const papers = professor.papers || [];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-16 flex flex-col">
      {/* ─── TOP APP NAVBAR ─────────────────────────────────────────────────── */}
      <AppNavbar />

      {/* Top Header / Back Button */}
      <div className="bg-white border-b border-slate-200/80 sticky top-16 z-20 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link
            href="/professor-directory"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Faculty Directory</span>
          </Link>

          <Link
            href={`/professor-directory/${professor.id}/outreach`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs shadow-indigo-600/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Outreach Email</span>
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8 flex-1 w-full">
        {/* Profile Card */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            {/* Avatar */}
            <ProfessorAvatar
              name={professor.name}
              photoUrl={professor.photoUrl}
              size="xl"
            />

            {/* Identity */}
            <div className="space-y-2 flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {professor.name}
              </h1>
              {professor.title && (
                <p className="text-sm font-semibold text-indigo-600">
                  {professor.title}
                </p>
              )}
              {professor.department && (
                <p className="text-xs text-slate-500 font-medium">
                  {professor.department}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs text-slate-600">
                <span className="flex items-center gap-1 font-semibold text-slate-800">
                  <Building2 className="w-4 h-4 text-indigo-500" />
                  <span>{professor.university}</span>
                </span>

                {professor.country && (() => {
                  const { name: countryName } = getCountryDisplay(professor.country);
                  return (
                    <span className="flex items-center gap-1.5 font-medium text-slate-700">
                      <CountryFlag country={professor.country} size="xs" />
                      <span>{countryName}</span>
                    </span>
                  );
                })()}

                {professor.websiteUrl && (
                  <a
                    href={professor.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 hover:underline font-semibold"
                    title={`Open website: ${professor.websiteUrl}`}
                  >
                    <Globe className="w-3.5 h-3.5 text-indigo-500" />
                    <span>View Website</span>
                    <ExternalLink className="w-2.5 h-2.5 text-indigo-400" />
                  </a>
                )}

                {professor.email && (
                  <a
                    href={`mailto:${professor.email}`}
                    className="flex items-center gap-1 text-indigo-600 hover:underline"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{professor.email}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Bio */}
          {professor.bio && (
            <div className="pt-4 border-t border-slate-100 space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                About &amp; Lab Mission
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                {professor.bio}
              </p>
            </div>
          )}

          {/* Research Areas */}
          {professor.researchFields && professor.researchFields.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Research Fields &amp; Interests
              </h3>
              <div className="flex flex-wrap gap-2">
                {professor.researchFields.map((field, idx) => (
                  <span
                    key={`${field}-${idx}`}
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-indigo-50/80 border border-indigo-100 text-indigo-700"
                  >
                    {field}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Publications Section (ALL cached papers) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Publications &amp; Papers
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {papers.length} {papers.length === 1 ? 'publication' : 'publications'}
            </span>
          </div>

          {papers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              No publications cached for this faculty member yet.
            </div>
          ) : (
            <div className="space-y-3">
              {papers.map((paper, idx) => (
                <div
                  key={paper.id || `paper-${idx}`}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-indigo-200 transition-colors shadow-2xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="inline-block text-[11px] font-bold text-indigo-600 uppercase tracking-wide">
                        {paper.venue || 'Research Paper'} {paper.year ? `• ${paper.year}` : ''}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        &ldquo;{paper.title}&rdquo;
                      </h3>
                    </div>

                    {paper.link && (
                      <a
                        href={paper.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:text-indigo-600 hover:border-indigo-300 transition-all shrink-0"
                      >
                        <span>Paper</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
