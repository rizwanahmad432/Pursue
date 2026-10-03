'use client';

import React, { useState } from 'react';
import { Globe2, Search, ArrowRight, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { COUNTRIES_LIST, type CountryOption } from './constants';
import { CountryFlag } from '@/components/country-flag';
import { useWizardStore } from '@/store/wizard-store';
import { useUpdateApplicationPreferences } from '@/hooks/use-academic';
import type { StudentProfileData } from '@/types/profile';

interface StepCountryProps {
  profile?: StudentProfileData;
  onNext: () => void;
  onBack: () => void;
}

export function StepCountry({ profile, onNext, onBack }: StepCountryProps) {
  const { targetCountry: storedCountry, setCountry } = useWizardStore();
  const updatePreferencesMutation = useUpdateApplicationPreferences();

  const [selectedCountry, setSelectedCountry] = useState<string>(
    storedCountry || profile?.targetCountry || 'United States'
  );
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const filteredCountries = COUNTRIES_LIST.filter(
    (c) =>
      c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      c.code.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountry) {
      setError('Please select a target country.');
      return;
    }

    setError(null);
    setCountry(selectedCountry);

    try {
      await updatePreferencesMutation.mutateAsync({
        targetCountry: selectedCountry,
      });
    } catch {
      // Local wizard state is updated even if unauthenticated
    }

    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-7"
    >
      {/* Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/60 text-indigo-700">
          <Globe2 className="w-3.5 h-3.5 text-indigo-600" />
          <span>Step 2: Geographic Destination</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Where do you want to apply?
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          Pick your target destination. We’ll query live research institutions and active university labs in this country via OpenAlex.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Search Input for Countries */}
      <div className="space-y-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Type to filter countries (e.g. Germany, UK, US, Japan)..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition-all shadow-2xs"
          />
        </div>

        {/* Countries Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
          {filteredCountries.map((c: CountryOption) => {
            const isSelected = selectedCountry.toLowerCase() === c.name.toLowerCase();
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setSelectedCountry(c.name)}
                className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20 shadow-xs'
                    : 'border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/50 bg-white'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <CountryFlag
                    country={c.code}
                    size="lg"
                    className="rounded-md shadow-2xs border border-slate-200/80 shrink-0"
                  />
                  <div className="truncate">
                    <span className="block font-bold text-xs text-slate-900 truncate">
                      {c.name}
                    </span>
                    <span className="block text-[11px] text-slate-400 font-mono">
                      {c.code}
                    </span>
                  </div>
                </div>

                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-2 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}

          {filteredCountries.length === 0 && (
            <div className="col-span-full py-8 text-center text-slate-500 text-xs">
              No matching countries found for &ldquo;{searchFilter}&rdquo;. Try another name.
            </div>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          disabled={updatePreferencesMutation.isPending}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm shadow-indigo-600/20 transition-all disabled:opacity-50 cursor-pointer"
        >
          {updatePreferencesMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span>Continue to Universities</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
