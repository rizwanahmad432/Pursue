'use client';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  Search,
  ArrowRight,
  ArrowLeft,
  MapPin,
  BookOpen,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Check,
} from 'lucide-react';
import { useWizardStore } from '@/store/wizard-store';
import { useUniversities } from '@/hooks/use-academic';
import { CountryFlag } from '@/components/country-flag';
import type { University } from '@/types/academic';

interface StepUniversityProps {
  onNext: () => void;
  onBack: () => void;
}

export function StepUniversity({ onNext, onBack }: StepUniversityProps) {
  const {
    targetCountry,
    selectedUniversity,
    setSelectedUniversity,
  } = useWizardStore();

  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');

  // 350ms debounce for university search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data: universities,
    isLoading,
    isError,
    error,
    refetch,
  } = useUniversities(targetCountry, debouncedQuery);

  const handleSelect = (uni: University) => {
    setSelectedUniversity({
      id: uni.id,
      name: uni.name,
      city: uni.city,
      country: uni.country,
      worksCount: uni.worksCount,
    });
    onNext();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-7">
      {/* Title & Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/60 text-indigo-700">
            <Building2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Step 3: Select University (Live Data)</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            {targetCountry && (
              <CountryFlag country={targetCountry} size="md" className="rounded-sm shadow-2xs border border-slate-200/80 mr-1" />
            )}
            <span>Universities in {targetCountry || 'your chosen country'}</span>
          </h2>
          <p className="text-sm text-slate-600">
            Fetched live via OpenAlex. Filtered by active research institutions and ranked by academic output.
          </p>
        </div>

        {selectedUniversity && (
          <div className="shrink-0 px-3.5 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-800 flex items-center gap-2">
            <Check className="w-4 h-4 text-indigo-600" />
            <span>Selected: {selectedUniversity.name}</span>
          </div>
        )}
      </div>

      {/* University Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={`Search by university name in ${targetCountry || 'country'} (e.g. Munich, Oxford, Stanford)...`}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition-all shadow-2xs"
        />
      </div>

      {/* Error State with 503 Retry Button */}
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
                  : 'The global academic API is temporarily busy or rate-limited. Please retry in a few moments.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        </div>
      )}

      {/* Missing Country State */}
      {!targetCountry && (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-amber-200 bg-amber-50/50 space-y-3">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              No target country selected yet
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Please go back to Step 2 and choose a destination country so we can fetch real universities for you.
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Select Target Country in Step 2</span>
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3"
            >
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-3.5 w-1/2 bg-slate-200 rounded" />
              <div className="flex items-center justify-between pt-3">
                <div className="h-4 w-24 bg-slate-200 rounded" />
                <div className="h-8 w-20 bg-slate-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results Grid */}
      {!isLoading && !isError && universities && universities.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[460px] overflow-y-auto pr-1">
          {universities.map((uni: University) => {
            const isSelected = selectedUniversity?.id === uni.id;
            return (
              <div
                key={uni.id}
                className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/20 shadow-xs'
                    : 'border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/40 bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">
                      {uni.name}
                    </h3>
                    {uni.homepage_url && (
                      <a
                        href={uni.homepage_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={(e) => e.stopPropagation()}
                        className="text-slate-400 hover:text-indigo-600 transition-colors shrink-0"
                        title="Open university website"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    {uni.city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{uni.city}</span>
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>{uni.worksCount.toLocaleString()} works recorded</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-mono text-slate-400">
                    ID: {uni.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelect(uni)}
                    className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-700'
                    }`}
                  >
                    <span>{isSelected ? 'Selected' : 'Select'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && universities && universities.length === 0 && (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-200 space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            No universities found matching your search.
          </p>
          <p className="text-xs text-slate-400">
            Try adjusting your query or go back to select another country.
          </p>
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
          <span>Back to Country</span>
        </button>

        {selectedUniversity && (
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <span>Proceed with {selectedUniversity.name.split(' ')[0]}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
