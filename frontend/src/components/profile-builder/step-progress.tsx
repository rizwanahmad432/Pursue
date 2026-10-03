'use client';

import { Check } from 'lucide-react';
import type { StudentProfileData } from '@/types/profile';

interface StepProgressProps {
  currentStep: number;
  onStepChange: (step: number) => void;
  profile?: StudentProfileData;
}

const STEPS = [
  { number: 1, label: 'Basic Info', shortLabel: 'Identity' },
  { number: 2, label: 'Education', shortLabel: 'Degrees' },
  { number: 3, label: 'Experience', shortLabel: 'Experience' },
  { number: 4, label: 'Projects', shortLabel: 'Projects' },
  { number: 5, label: 'Publications', shortLabel: 'Publications' },
];

export function StepProgress({ currentStep, onStepChange, profile }: StepProgressProps) {
  const maxStepReached = Math.max(profile?.currentStep ?? 1, currentStep);

  const isStepCompleted = (stepNum: number) => {
    if (stepNum < currentStep) return true;
    if (!profile) return false;
    if (stepNum === 1) return Boolean(profile.headline || profile.bio || (profile.skills && profile.skills.length > 0));
    if (stepNum === 2) return profile.education && profile.education.length > 0;
    if (stepNum === 3) return profile.experience && profile.experience.length > 0;
    if (stepNum === 4) return profile.projects && profile.projects.length > 0;
    if (stepNum === 5) return profile.publications && profile.publications.length > 0;
    return false;
  };

  const percentage = Math.min(100, Math.round((currentStep / 5) * 100));

  return (
    <section
      className="w-full bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs"
      aria-label="Profile Completion Progress"
    >
      {/* Labels & Percentage */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-medium mb-3">
        <span className="text-slate-900 font-bold tracking-tight">
          Dossier Completion Progress
        </span>
        <span className="text-indigo-600 font-semibold">
          Step {currentStep} of 5 <span className="text-slate-400 font-normal">({percentage}% Complete)</span>
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Step Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {STEPS.map((step) => {
          const isActive = currentStep === step.number;
          const completed = isStepCompleted(step.number);
          const isClickable = step.number <= maxStepReached || completed;

          return (
            <button
              key={step.number}
              type="button"
              disabled={!isClickable}
              onClick={() => onStepChange(step.number)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium border transition-all text-left select-none ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                  : completed
                  ? 'bg-emerald-50/40 text-slate-800 border-emerald-200/80 hover:bg-emerald-50 cursor-pointer'
                  : 'bg-slate-50/60 text-slate-500 border-slate-200/70 cursor-not-allowed'
              }`}
            >
              {/* Step indicator circle */}
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold ${
                  isActive
                    ? 'bg-white text-indigo-600'
                    : completed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {completed && !isActive ? (
                  <Check className="w-3 h-3 stroke-[2.5]" />
                ) : (
                  <span>{step.number}</span>
                )}
              </div>

              <div className="truncate">
                <span className="block leading-tight font-bold">
                  Step {step.number}
                </span>
                <span className={`block truncate text-[11px] leading-tight ${isActive ? 'text-indigo-100' : 'text-slate-500'}`}>
                  {step.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
