'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Compass,
  ArrowLeft,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useProfile } from '@/hooks/use-profile';
import { useWizardStore } from '@/store/wizard-store';
import { WizardStepper } from '@/components/outreach-wizard/wizard-stepper';
import { StepDegreeField } from '@/components/outreach-wizard/step-degree-field';
import { StepCountry } from '@/components/outreach-wizard/step-country';
import { StepUniversity } from '@/components/outreach-wizard/step-university';
import { StepProfessor } from '@/components/outreach-wizard/step-professor';

export default function OutreachWizardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { profile } = useProfile();

  const {
    currentStep,
    setStep,
    targetDegree,
    targetField,
    targetCountry,
    selectedUniversity,
  } = useWizardStore();

  const [maxStepUnlocked, setMaxStepUnlocked] = useState<number>(1);

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  // Update max step unlocked as user progresses
  useEffect(() => {
    let unlocked = 1;
    if (targetDegree && targetField) unlocked = 2;
    if (targetDegree && targetField && targetCountry) unlocked = 3;
    if (targetDegree && targetField && targetCountry && selectedUniversity) unlocked = 4;

    setMaxStepUnlocked((prev) => Math.max(prev, unlocked, currentStep));
  }, [targetDegree, targetField, targetCountry, selectedUniversity, currentStep]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-16">
      {/* ─── Top Navigation Header ─────────────────────────────────────────── */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>

            <div className="h-4 w-px bg-slate-200" />

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-sm text-slate-900 tracking-tight">
                Outreach Wizard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/professor-directory"
              className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors hidden sm:inline"
            >
              Manual Directory Browse
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Main Content Container ─────────────────────────────────────────── */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Stepper Bar */}
        <WizardStepper
          currentStep={currentStep}
          onStepChange={(s) => setStep(s)}
          maxStepUnlocked={maxStepUnlocked}
        />

        {/* Step Views */}
        {currentStep === 1 && (
          <StepDegreeField
            profile={profile}
            onNext={() => setStep(2)}
          />
        )}

        {currentStep === 2 && (
          <StepCountry
            profile={profile}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}

        {currentStep === 3 && (
          <StepUniversity
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        )}

        {currentStep === 4 && (
          <StepProfessor
            onBack={() => setStep(3)}
            onChangeUniversity={() => setStep(3)}
          />
        )}
      </main>
    </div>
  );
}
