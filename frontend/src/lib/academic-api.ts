import { apiClient } from './api-client';
import type {
  ProfessorsByInstitutionResponse,
  ProfessorProfile,
  SelectProfessorResponse,
  University,
} from '@/types/academic';

/**
 * Searches real universities in a country using the OpenAlex backend proxy.
 * Note: pass the country NAME (e.g. "Germany", "United States") or ISO code.
 */
export async function searchUniversities(
  country: string,
  query?: string
): Promise<University[]> {
  const params = new URLSearchParams();
  params.set('country', country);
  if (query && query.trim().length > 0) {
    params.set('query', query.trim());
  }

  const res = await apiClient.get<University[]>(`/academic/universities?${params.toString()}`);
  return res.data;
}

/**
 * Searches professors affiliated with an institution, optionally filtered by research field.
 */
export async function searchProfessorsByInstitution(
  institutionId: string,
  field?: string,
  page = 1,
  perPage = 12
): Promise<ProfessorsByInstitutionResponse> {
  const params = new URLSearchParams();
  params.set('institutionId', institutionId);
  if (field && field.trim().length > 0 && field !== 'All Domains') {
    params.set('field', field.trim());
  }
  params.set('page', String(page));
  params.set('perPage', String(perPage));

  const res = await apiClient.get<ProfessorsByInstitutionResponse>(
    `/academic/professors?${params.toString()}`
  );
  return res.data;
}

/**
 * Fetches full professor profile and top 10 recent works from OpenAlex.
 */
export async function getProfessorProfile(
  openAlexId: string
): Promise<ProfessorProfile> {
  const cleanId = encodeURIComponent(openAlexId);
  const res = await apiClient.get<ProfessorProfile>(`/academic/professors/${cleanId}`);
  return res.data;
}

/**
 * Caches the selected professor in the local PostgreSQL database and returns { professorId }
 * for downstream email generation and tracking.
 */
export async function selectProfessor(
  openAlexId: string
): Promise<SelectProfessorResponse> {
  const cleanId = encodeURIComponent(openAlexId);
  const res = await apiClient.post<SelectProfessorResponse>(
    `/academic/professors/${cleanId}/select`
  );
  return res.data;
}
