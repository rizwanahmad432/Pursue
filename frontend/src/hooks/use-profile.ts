import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useCallback } from 'react';
import {
  fetchProfile,
  updateBasicInfo as updateBasicInfoApi,
  updateCurrentStep as updateCurrentStepApi,
  createEducation as createEducationApi,
  updateEducation as updateEducationApi,
  deleteEducation as deleteEducationApi,
  createExperience as createExperienceApi,
  updateExperience as updateExperienceApi,
  deleteExperience as deleteExperienceApi,
  createProject as createProjectApi,
  updateProject as updateProjectApi,
  deleteProject as deleteProjectApi,
  createPublication as createPublicationApi,
  updatePublication as updatePublicationApi,
  deletePublication as deletePublicationApi,
  uploadPhoto as uploadPhotoApi,
  uploadCv as uploadCvApi,
  deleteUploadedCv as deleteUploadedCvApi,
  clearProfileCv as clearProfileCvApi,
  updateCvPreference as updateCvPreferenceApi,
  parseUploadedCv as parseUploadedCvApi,
  importParsedCv as importParsedCvApi,
} from '@/lib/profile-api';
import type {
  EducationPayload,
  ExperiencePayload,
  ProjectPayload,
  PublicationPayload,
  UpdateBasicInfoPayload,
  ParsedCvData,
} from '@/types/profile';

export function useProfile() {
  const queryClient = useQueryClient();
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const markSaved = useCallback(() => {
    setLastSavedAt(new Date());
  }, []);

  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: fetchProfile,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['profile'] });
    queryClient.invalidateQueries({ queryKey: ['cv-preview'] });
    markSaved();
  }, [queryClient, markSaved]);

  // ─── Basic Info ─────────────────────────────────────────────────────────────
  const updateBasicInfoMutation = useMutation({
    mutationFn: (payload: UpdateBasicInfoPayload) => updateBasicInfoApi(payload),
    onSuccess: () => invalidate(),
  });

  // ─── Step ───────────────────────────────────────────────────────────────────
  const updateStepMutation = useMutation({
    mutationFn: (step: number) => updateCurrentStepApi(step),
    onSuccess: () => invalidate(),
  });

  // ─── Education ──────────────────────────────────────────────────────────────
  const createEducationMutation = useMutation({
    mutationFn: (payload: EducationPayload) => createEducationApi(payload),
    onSuccess: () => invalidate(),
  });

  const updateEducationMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<EducationPayload> }) =>
      updateEducationApi(id, payload),
    onSuccess: () => invalidate(),
  });

  const deleteEducationMutation = useMutation({
    mutationFn: (id: string) => deleteEducationApi(id),
    onSuccess: () => invalidate(),
  });

  // ─── Experience ─────────────────────────────────────────────────────────────
  const createExperienceMutation = useMutation({
    mutationFn: (payload: ExperiencePayload) => createExperienceApi(payload),
    onSuccess: () => invalidate(),
  });

  const updateExperienceMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ExperiencePayload> }) =>
      updateExperienceApi(id, payload),
    onSuccess: () => invalidate(),
  });

  const deleteExperienceMutation = useMutation({
    mutationFn: (id: string) => deleteExperienceApi(id),
    onSuccess: () => invalidate(),
  });

  // ─── Projects ───────────────────────────────────────────────────────────────
  const createProjectMutation = useMutation({
    mutationFn: (payload: ProjectPayload) => createProjectApi(payload),
    onSuccess: () => invalidate(),
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ProjectPayload> }) =>
      updateProjectApi(id, payload),
    onSuccess: () => invalidate(),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id: string) => deleteProjectApi(id),
    onSuccess: () => invalidate(),
  });

  // ─── Publications ───────────────────────────────────────────────────────────
  const createPublicationMutation = useMutation({
    mutationFn: (payload: PublicationPayload) => createPublicationApi(payload),
    onSuccess: () => invalidate(),
  });

  const updatePublicationMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<PublicationPayload> }) =>
      updatePublicationApi(id, payload),
    onSuccess: () => invalidate(),
  });

  const deletePublicationMutation = useMutation({
    mutationFn: (id: string) => deletePublicationApi(id),
    onSuccess: () => invalidate(),
  });

  // ─── Photo & CV Upload / Preference ──────────────────────────────────────────
  const uploadPhotoMutation = useMutation({
    mutationFn: (file: File) => uploadPhotoApi(file),
    onSuccess: () => invalidate(),
  });

  const uploadCvMutation = useMutation({
    mutationFn: (file: File) => uploadCvApi(file),
    onSuccess: () => invalidate(),
  });

  const deleteUploadedCvMutation = useMutation({
    mutationFn: () => deleteUploadedCvApi(),
    onSuccess: () => invalidate(),
  });

  const clearProfileCvMutation = useMutation({
    mutationFn: (deleteUploaded?: boolean) => clearProfileCvApi(deleteUploaded),
    onSuccess: () => invalidate(),
  });

  const updateCvPreferenceMutation = useMutation({
    mutationFn: (useUploadedCv: boolean) => updateCvPreferenceApi(useUploadedCv),
    onSuccess: () => invalidate(),
  });

  const parseUploadedCvMutation = useMutation({
    mutationFn: (file?: File) => parseUploadedCvApi(file),
  });

  const importParsedCvMutation = useMutation({
    mutationFn: (data: ParsedCvData) => importParsedCvApi(data),
    onSuccess: () => invalidate(),
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    error: profileQuery.error,
    refetch: profileQuery.refetch,
    lastSavedAt,
    markSaved,
    // Mutations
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
    uploadPhotoMutation,
    uploadCvMutation,
    deleteUploadedCvMutation,
    clearProfileCvMutation,
    updateCvPreferenceMutation,
    parseUploadedCvMutation,
    importParsedCvMutation,
  };
}
