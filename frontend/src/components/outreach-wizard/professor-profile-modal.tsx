'use client';

import React from 'react';
import {
  X,
  ExternalLink,
  BookOpen,
  Award,
  Calendar,
  Loader2,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { ProfessorAvatar } from '@/components/professor-avatar';
import { CountryFlag } from '@/components/country-flag';
import { getCountryDisplay } from '@/lib/country-flags';
import { useProfessorProfile, useSelectProfessor } from '@/hooks/use-academic';

interface ProfessorProfileModalProps {
  openAlexId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (professorId: string) => void;
}

export function ProfessorProfileModal({
  openAlexId,
  isOpen,
  onClose,
  onConfirm,
}: ProfessorProfileModalProps) {
  const { data: profile, isLoading, isError, error } = useProfessorProfile(
    isOpen ? openAlexId : null
  );

  const selectProfessorMutation = useSelectProfessor();

  if (!isOpen || !openAlexId) return null;

  const handleConfirm = async () => {
    try {
      const res = await selectProfessorMutation.mutateAsync(openAlexId);
      if (res?.professorId) {
        onConfirm(res.professorId);
      }
    } catch (err: unknown) {
      console.error('Failed to cache professor:', err);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/60">
          <div className="flex items-center gap-3.5">
            <ProfessorAvatar
              name={profile?.name || 'Faculty Member'}
              size="md"
            />
            <div>
              <h3 className="text-lg font-bold text-slate-900 leading-tight">
                {isLoading ? 'Loading Faculty Profile...' : profile?.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {profile?.institution || 'Academic Institution'} • OpenAlex ID:{' '}
                <span className="font-mono text-slate-400">{openAlexId}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {isLoading && (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-xs font-medium">Fetching real-time publication history...</p>
            </div>
          )}

          {isError && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                {error instanceof Error
                  ? error.message
                  : 'Could not fetch professor details. Please try again.'}
              </span>
            </div>
          )}

          {profile && (
            <>
              {/* Stats overview */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Works Recorded
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span className="text-base font-extrabold text-slate-900">
                      {profile.worksCount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Citations
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Award className="w-4 h-4 text-emerald-600" />
                    <span className="text-base font-extrabold text-slate-900">
                      {profile.citedByCount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Primary Region
                  </span>
                  <div className="flex items-center gap-1.5 mt-1 font-semibold text-slate-800 text-sm">
                    {(() => {
                      const { name: countryName } = getCountryDisplay(profile.country);
                      return (
                        <span className="flex items-center gap-1.5">
                          <CountryFlag country={profile.country} size="sm" />
                          <span>{countryName}</span>
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Research Concepts */}
              {profile.topConcepts && profile.topConcepts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Top Research Specializations
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.topConcepts.map((concept) => (
                      <span
                        key={concept}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 border border-indigo-200/70 text-indigo-700"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Papers */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>Recent Breakthrough Publications ({profile.recentPapers?.length || 0})</span>
                  <span className="text-[11px] text-slate-400 font-normal">Sorted by date</span>
                </h4>

                <div className="space-y-2.5">
                  {profile.recentPapers && profile.recentPapers.length > 0 ? (
                    profile.recentPapers.map((paper, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-all space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                            {paper.title}
                          </p>
                          {paper.url && (
                            <a
                              href={paper.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0 mt-0.5"
                              title="View paper"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          {paper.year && (
                            <span className="flex items-center gap-1 font-mono">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{paper.year}</span>
                            </span>
                          )}
                          {paper.venue && (
                            <span className="truncate max-w-[260px] text-slate-600 font-medium">
                              {paper.venue}
                            </span>
                          )}
                          {paper.citedByCount > 0 && (
                            <span className="text-emerald-600 font-semibold">
                              {paper.citedByCount} citations
                            </span>
                          )}
                          {paper.source && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                paper.source === 'both'
                                  ? 'bg-purple-50 text-purple-700 border border-purple-200/80'
                                  : paper.source === 'semantic_scholar'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200/80'
                                  : 'bg-indigo-50 text-indigo-700 border border-indigo-200/80'
                              }`}
                            >
                              {paper.source === 'both'
                                ? 'OpenAlex + Semantic Scholar'
                                : paper.source === 'semantic_scholar'
                                ? 'Semantic Scholar'
                                : 'OpenAlex'}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 py-3 italic">
                      No recent papers indexed by OpenAlex for this author.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading || isError || selectProfessorMutation.isPending}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm shadow-indigo-600/20 transition-all disabled:opacity-50 cursor-pointer"
          >
            {selectProfessorMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving to Database...</span>
              </>
            ) : (
              <>
                <span>Confirm &amp; Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
