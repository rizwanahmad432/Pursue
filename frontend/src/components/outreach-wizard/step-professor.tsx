'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  GraduationCap,
  BookOpen,
  Award,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Info,
} from 'lucide-react';
import { useWizardStore } from '@/store/wizard-store';
import { useProfessorsByInstitution } from '@/hooks/use-academic';
import { ProfessorProfileModal } from './professor-profile-modal';
import { ProfessorAvatar } from '@/components/professor-avatar';
import type { ProfessorSearchResult } from '@/types/academic';

interface StepProfessorProps {
  onBack: () => void;
  onChangeUniversity: () => void;
}

export function StepProfessor({ onBack, onChangeUniversity }: StepProfessorProps) {
  const router = useRouter();
  const {
    selectedUniversity,
    targetField,
    setSelectedProfessor,
  } = useWizardStore();

  const [activeModalId, setActiveModalId] = useState<string | null>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useProfessorsByInstitution(selectedUniversity?.id, targetField);

  const professors = data?.professors || [];
  const total = data?.total || 0;
  const usedFallback = Boolean(data?.usedFallback);

  const handleOpenModal = (prof: ProfessorSearchResult) => {
    setSelectedProfessor(prof);
    setActiveModalId(prof.openAlexId);
  };

  const handleConfirmedProfessor = (localDbProfessorId: string) => {
    setActiveModalId(null);
    router.push(`/outreach/${localDbProfessorId}/compose`);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-7">
      {/* Title & Filter Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/60 text-indigo-700">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
            <span>Step 4: Select Faculty &amp; PI (Live Data)</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {usedFallback
              ? `Top Researchers at ${selectedUniversity?.name || 'Selected University'}`
              : `Professors in ${targetField || 'Your Field'}`}
          </h2>
          <p className="text-sm text-slate-600">
            Affiliated with{' '}
            <span className="font-semibold text-slate-900">
              {selectedUniversity?.name || 'Selected University'}
            </span>
            . Ranked by scientific works and citations.
          </p>
        </div>

        <button
          type="button"
          onClick={onChangeUniversity}
          className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-700 underline underline-offset-4 cursor-pointer"
        >
          Change University
        </button>
      </div>

      {/* Fallback notification banner */}
      {usedFallback && professors.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-900 flex items-start gap-3 text-xs">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">
              Showing all top researchers at this university
            </span>
            <span className="text-amber-800">
              {' '}— no exact match for &lsquo;{targetField}&rsquo;. You can still browse and select any faculty member to generate personalized outreach!
            </span>
          </div>
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="p-6 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 space-y-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold">
                Couldn&apos;t reach the university database, try again.
              </h3>
              <p className="text-xs text-amber-700 mt-1">
                {error instanceof Error
                  ? error.message
                  : 'The global academic database is experiencing high traffic. Please retry.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Query</span>
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-4"
            >
              <div className="flex gap-3.5 items-center">
                <div className="w-12 h-12 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-1/2 bg-slate-200 rounded" />
                </div>
              </div>
              <div className="flex gap-1.5">
                <div className="h-5 w-20 bg-slate-200 rounded-md" />
                <div className="h-5 w-24 bg-slate-200 rounded-md" />
              </div>
              <div className="h-9 w-full bg-slate-200 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Results Grid */}
      {!isLoading && !isError && professors.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Showing top {professors.length} active researchers (Total {total})</span>
            <span>Sorted by works count</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
            {professors.map((prof: ProfessorSearchResult) => (
              <div
                key={prof.openAlexId}
                className="p-5 rounded-2xl border border-slate-200/90 hover:border-indigo-300 bg-white hover:shadow-xs transition-all flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-3">
                  {/* Top info */}
                  <div className="flex items-start gap-3.5">
                    <ProfessorAvatar name={prof.name} size="md" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                        {prof.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {prof.institution}
                      </p>
                    </div>
                  </div>

                  {/* Top concepts pills (up to 3) */}
                  {prof.topConcepts && prof.topConcepts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {prof.topConcepts.slice(0, 3).map((concept) => (
                        <span
                          key={concept}
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>{prof.worksCount.toLocaleString()} works</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">
                        {prof.citedByCount.toLocaleString()} citations
                      </span>
                    </span>
                  </div>
                </div>

                {/* Action button */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleOpenModal(prof)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer group-hover:bg-indigo-600 group-hover:text-white"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>View Profile &amp; Generate Outreach</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && professors.length === 0 && (
        <div className="text-center py-12 px-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-800">
              No matching professors found at this university for &ldquo;{targetField}&rdquo;.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              OpenAlex may not index researchers specifically tagged with this keyword at this institution.
              Try selecting a different university or broad research field.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={onChangeUniversity}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all shadow-sm cursor-pointer"
            >
              <span>Change University</span>
            </button>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Universities</span>
        </button>
      </div>

      {/* Professor Profile Modal */}
      <ProfessorProfileModal
        openAlexId={activeModalId}
        isOpen={Boolean(activeModalId)}
        onClose={() => setActiveModalId(null)}
        onConfirm={handleConfirmedProfessor}
      />
    </div>
  );
}
