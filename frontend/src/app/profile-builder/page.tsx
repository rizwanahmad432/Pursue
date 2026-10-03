'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useCurrentStudent } from '@/hooks/use-auth';
import { useProfile } from '@/hooks/use-profile';
import { ProfileHeader } from '@/components/profile-builder/profile-header';
import { StepProgress } from '@/components/profile-builder/step-progress';
import { ProfileSidebar } from '@/components/profile-builder/sidebar';
import { BasicInfoStep } from '@/components/profile-builder/steps/basic-info-step';
import { EducationStep } from '@/components/profile-builder/steps/education-step';
import { ExperienceStep } from '@/components/profile-builder/steps/experience-step';
import { ProjectsStep } from '@/components/profile-builder/steps/projects-step';
import { PublicationsStep } from '@/components/profile-builder/steps/publications-step';
import { CvUploadCard } from '@/components/profile-builder/cv-upload-card';

export default function ProfileBuilderPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { data: student } = useCurrentStudent();

  const {
    profile,
    isLoading,
    isError,
    error,
    refetch,
    lastSavedAt,
    updateBasicInfoMutation,
    updateStepMutation,
    createEducationMutation,
    updateEducationMutation,
    deleteEducationMutation,
    createExperienceMutation,
    updateExperienceMutation,
    deleteExperienceMutation,
    createProjectMutation,
    updateProjectMutation,
    deleteProjectMutation,
    createPublicationMutation,
    updatePublicationMutation,
    deletePublicationMutation,
  } = useProfile();

  const [activeStep, setActiveStep] = useState<number>(1);
  const [hasInitializedStep, setHasInitializedStep] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  // Resume at step matching currentStep from backend on first load
  useEffect(() => {
    if (profile && !hasInitializedStep) {
      const step = Math.min(Math.max(profile.currentStep || 1, 1), 5);
      setActiveStep(step);
      setHasInitializedStep(true);
    }
  }, [profile, hasInitializedStep]);

  if (!isAuthenticated) return null;

  // Format sync timestamp
  const syncTimeText = lastSavedAt
    ? lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '00:00';

  const isSaving =
    updateBasicInfoMutation.isPending ||
    updateStepMutation.isPending ||
    createEducationMutation.isPending ||
    updateEducationMutation.isPending ||
    deleteEducationMutation.isPending ||
    createExperienceMutation.isPending ||
    updateExperienceMutation.isPending ||
    deleteExperienceMutation.isPending ||
    createProjectMutation.isPending ||
    updateProjectMutation.isPending ||
    deleteProjectMutation.isPending ||
    createPublicationMutation.isPending ||
    updatePublicationMutation.isPending ||
    deletePublicationMutation.isPending;

  const handleStepAdvance = async (targetNextStep: number) => {
    setErrorMessage(null);
    try {
      if (targetNextStep > (profile?.currentStep ?? 1)) {
        await updateStepMutation.mutateAsync(targetNextStep);
      }
      setActiveStep(targetNextStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to advance step';
      setErrorMessage(msg);
    }
  };

  const handleFinishDossier = async () => {
    setErrorMessage(null);
    try {
      await updateStepMutation.mutateAsync(5);
      setSuccessBanner(
        'Congratulations! Your researcher dossier has been completed and saved to the cloud.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to finalize profile';
      setErrorMessage(msg);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <ProfileHeader lastSavedAt={lastSavedAt} />

        {/* Global Progress Bar Section */}
        <StepProgress
          currentStep={activeStep}
          onStepChange={(s) => {
            setErrorMessage(null);
            setActiveStep(s);
          }}
          profile={profile}
        />

        {/* Notifications / Errors */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {successBanner && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessBanner(null)}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs flex flex-col items-center justify-center min-h-[420px] gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-sm font-medium text-slate-500">
                Retrieving your academic dossier from cloud storage...
              </p>
            </div>
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs animate-pulse min-h-[300px]" />
          </div>
        ) : isError ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 shadow-xs text-center max-w-lg mx-auto my-12">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Could not load profile
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {(error as Error)?.message || 'Please check your connection and try again.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Retry
            </button>
          </div>
        ) : (
          /* Main Two-Column Layout (~65% Left, ~35% Right) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Form per Step */}
            <main className="lg:col-span-8">
              {/* CV Upload & AI Auto-Fill Card */}
              <CvUploadCard
                profile={profile}
                onProfileUpdated={() => refetch()}
                className="mb-6"
              />

              {activeStep === 1 && (
                <BasicInfoStep
                  profile={profile}
                  onSave={async (payload) => {
                    await updateBasicInfoMutation.mutateAsync(payload);
                  }}
                  onNext={() => handleStepAdvance(2)}
                  syncTimeText={syncTimeText}
                  isSaving={isSaving}
                />
              )}

              {activeStep === 2 && (
                <EducationStep
                  education={profile?.education || []}
                  onAdd={async (payload) => {
                    await createEducationMutation.mutateAsync(payload);
                  }}
                  onUpdate={async (id, payload) => {
                    await updateEducationMutation.mutateAsync({ id, payload });
                  }}
                  onDelete={async (id) => {
                    await deleteEducationMutation.mutateAsync(id);
                  }}
                  onBack={() => setActiveStep(1)}
                  onNext={() => handleStepAdvance(3)}
                  syncTimeText={syncTimeText}
                  isSaving={isSaving}
                />
              )}

              {activeStep === 3 && (
                <ExperienceStep
                  experience={profile?.experience || []}
                  onAdd={async (payload) => {
                    await createExperienceMutation.mutateAsync(payload);
                  }}
                  onUpdate={async (id, payload) => {
                    await updateExperienceMutation.mutateAsync({ id, payload });
                  }}
                  onDelete={async (id) => {
                    await deleteExperienceMutation.mutateAsync(id);
                  }}
                  onBack={() => setActiveStep(2)}
                  onNext={() => handleStepAdvance(4)}
                  syncTimeText={syncTimeText}
                  isSaving={isSaving}
                />
              )}

              {activeStep === 4 && (
                <ProjectsStep
                  projects={profile?.projects || []}
                  onAdd={async (payload) => {
                    await createProjectMutation.mutateAsync(payload);
                  }}
                  onUpdate={async (id, payload) => {
                    await updateProjectMutation.mutateAsync({ id, payload });
                  }}
                  onDelete={async (id) => {
                    await deleteProjectMutation.mutateAsync(id);
                  }}
                  onBack={() => setActiveStep(3)}
                  onNext={() => handleStepAdvance(5)}
                  syncTimeText={syncTimeText}
                  isSaving={isSaving}
                />
              )}

              {activeStep === 5 && (
                <PublicationsStep
                  publications={profile?.publications || []}
                  onAdd={async (payload) => {
                    await createPublicationMutation.mutateAsync(payload);
                  }}
                  onUpdate={async (id, payload) => {
                    await updatePublicationMutation.mutateAsync({ id, payload });
                  }}
                  onDelete={async (id) => {
                    await deletePublicationMutation.mutateAsync(id);
                  }}
                  onBack={() => setActiveStep(4)}
                  onFinish={handleFinishDossier}
                  syncTimeText={syncTimeText}
                  isSaving={isSaving}
                />
              )}
            </main>

            {/* Right Column: Persistent Sidebar (~35%) */}
            <div className="lg:col-span-4 sticky top-6">
              <ProfileSidebar
                profile={profile}
                studentName={student?.name}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
