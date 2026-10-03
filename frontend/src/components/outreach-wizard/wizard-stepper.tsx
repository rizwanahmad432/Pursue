'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface WizardStepperProps {
  currentStep: number;
  onStepChange: (step: number) => void;
  maxStepUnlocked: number;
}

const WIZARD_STEPS = [
  { number: 1, label: 'Degree & Field', shortLabel: 'Field' },
  { number: 2, label: 'Country', shortLabel: 'Country' },
  { number: 3, label: 'University', shortLabel: 'University' },
  { number: 4, label: 'Professor', shortLabel: 'Professor' },
];

export function WizardStepper({
  currentStep,
  onStepChange,
  maxStepUnlocked,
}: WizardStepperProps) {
  const percentage = Math.min(100, Math.round((currentStep / 4) * 100));

  return (
    <section
      className="w-full bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs"
      aria-label="Outreach Wizard Step Progress"
    >
      {/* Header and Progress Percentage */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-medium mb-3">
        <span className="text-slate-900 font-bold tracking-tight flex items-center gap-2">
          <span>Guided Outreach Setup</span>
        </span>
        <span className="text-indigo-600 font-semibold">
          Step {currentStep} of 4{' '}
          <span className="text-slate-400 font-normal">({percentage}% Complete)</span>
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Step Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {WIZARD_STEPS.map((step) => {
          const isActive = currentStep === step.number;
          const isCompleted = step.number < currentStep;
          const isClickable = step.number <= maxStepUnlocked || isCompleted;

          return (
            <button
              key={step.number}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepChange(step.number)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-all text-left select-none ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/20'
                  : isCompleted
                  ? 'bg-emerald-50/50 text-slate-800 border-emerald-200 hover:bg-emerald-50 cursor-pointer'
                  : isClickable
                  ? 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 cursor-pointer'
                  : 'bg-slate-50/60 text-slate-400 border-slate-200/70 cursor-not-allowed opacity-60'
              }`}
            >
              {/* Step indicator circle */}
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold ${
                  isActive
                    ? 'bg-white text-indigo-600'
                    : isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isCompleted && !isActive ? (
                  <Check className="w-3 h-3 stroke-[2.5]" />
                ) : (
                  <span>{step.number}</span>
                )}
              </div>

              <div className="truncate">
                <span className="block leading-tight font-bold">
                  Step {step.number}
                </span>
                <span
                  className={`block truncate text-[11px] leading-tight ${
                    isActive ? 'text-indigo-100' : 'text-slate-500'
                  }`}
                >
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
