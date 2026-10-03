'use client';

import React, { useState, useEffect } from 'react';
import { GraduationCap, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { TARGET_DEGREES, TARGET_FIELDS } from './constants';
import { useWizardStore } from '@/store/wizard-store';
import { useUpdateApplicationPreferences } from '@/hooks/use-academic';
import type { StudentProfileData } from '@/types/profile';

interface StepDegreeFieldProps {
  profile?: StudentProfileData;
  onNext: () => void;
}

export function StepDegreeField({ profile, onNext }: StepDegreeFieldProps) {
  const { targetDegree: storedDegree, targetField: storedField, setDegreeAndField } = useWizardStore();
  const updatePreferencesMutation = useUpdateApplicationPreferences();

  const [degree, setDegree] = useState<string>(
    storedDegree || profile?.targetDegree || 'PhD'
  );
  const [field, setField] = useState<string>(
    storedField || profile?.targetField || 'Machine Learning'
  );
  const [error, setError] = useState<string | null>(null);

  // Sync with profile if loaded later and nothing stored yet
  useEffect(() => {
    if (!storedDegree && profile?.targetDegree) {
      setDegree(profile.targetDegree);
    }
    if (!storedField && profile?.targetField) {
      setField(profile.targetField);
    }
  }, [profile, storedDegree, storedField]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!degree) {
      setError('Please select your target degree level.');
      return;
    }
    if (!field) {
      setError('Please select your target research field.');
      return;
    }

    setError(null);
    setDegreeAndField(degree, field);

    try {
      await updatePreferencesMutation.mutateAsync({
        targetDegree: degree,
        targetField: field,
      });
    } catch {
      // Continue even if offline/unauthenticated; local wizard store has state
    }

    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-8"
    >
      {/* Title & Introduction */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/60 text-indigo-700">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Step 1: Academic Aim</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          What degree &amp; research domain are you targeting?
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          We’ll tailor university matching and faculty search based on your target degree level and specialization.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Degree Selection */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Target Degree Level <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TARGET_DEGREES.map((deg) => {
            const isSelected = degree === deg.value;
            return (
              <button
                key={deg.value}
                type="button"
                onClick={() => setDegree(deg.value)}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>
                <div>
                  <span className="block font-bold text-sm text-slate-900">
                    {deg.value}
                  </span>
                  <span className="block text-xs text-slate-500 leading-tight mt-0.5">
                    {deg.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Field Selection */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Target Research Field / Specialization <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <select
            value={field}
            onChange={(e) => setField(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10 text-sm font-medium text-slate-900 outline-none transition-all cursor-pointer shadow-2xs"
          >
            {TARGET_FIELDS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-slate-400">
          This aligns with global publication concepts in OpenAlex to match leading principal investigators.
        </p>
      </div>

      {/* Submit / Continue Button */}
      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={updatePreferencesMutation.isPending}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm shadow-indigo-600/20 transition-all disabled:opacity-50 cursor-pointer"
        >
          {updatePreferencesMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Preferences...</span>
            </>
          ) : (
            <>
              <span>Continue to Country</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
