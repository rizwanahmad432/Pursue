import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  searchUniversities,
  searchProfessorsByInstitution,
  getProfessorProfile,
  selectProfessor,
} from '@/lib/academic-api';
import { updateApplicationPreferences } from '@/lib/profile-api';
import type { UpdateApplicationPreferencesPayload } from '@/types/profile';

/**
 * Hook to fetch real universities for a chosen country with optional debounced search query.
 */
export function useUniversities(country: string | null | undefined, query?: string) {
  return useQuery({
    queryKey: ['academic-universities', country, query],
    queryFn: () => searchUniversities(country!, query),
    enabled: Boolean(country && country.trim().length > 0),
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Hook to fetch live professors from an institution filtered by field.
 */
export function useProfessorsByInstitution(
  institutionId: string | null | undefined,
  field?: string | null,
  page = 1,
  perPage = 12
) {
  return useQuery({
    queryKey: ['academic-professors', institutionId, field, page, perPage],
    queryFn: () =>
      searchProfessorsByInstitution(
        institutionId!,
        field || undefined,
        page,
        perPage
      ),
    enabled: Boolean(institutionId && institutionId.trim().length > 0),
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Hook to fetch full professor profile with recent works for the modal preview.
 */
export function useProfessorProfile(openAlexId: string | null | undefined) {
  return useQuery({
    queryKey: ['academic-professor-profile', openAlexId],
    queryFn: () => getProfessorProfile(openAlexId!),
    enabled: Boolean(openAlexId && openAlexId.trim().length > 0),
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 1,
  });
}

/**
 * Mutation to select a professor, caching them to PostgreSQL and returning local professorId.
 */
export function useSelectProfessor() {
  return useMutation({
    mutationFn: (openAlexId: string) => selectProfessor(openAlexId),
  });
}

/**
 * Mutation to update student's application preferences (targetDegree, targetField, targetCountry).
 */
export function useUpdateApplicationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateApplicationPreferencesPayload) =>
      updateApplicationPreferences(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
