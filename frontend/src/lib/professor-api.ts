import { apiClient } from './api-client';
import type {
  ProfessorDetail,
  SearchProfessorsQuery,
  SearchProfessorsResponse,
} from '@/types/professor';

export async function searchProfessors(
  params?: SearchProfessorsQuery
): Promise<SearchProfessorsResponse> {
  const res = await apiClient.get<SearchProfessorsResponse>('/professors', {
    params,
  });
  return res.data;
}

export async function fetchProfessorById(id: string): Promise<ProfessorDetail> {
  const res = await apiClient.get<ProfessorDetail>(`/professors/${id}`);
  return res.data;
}
