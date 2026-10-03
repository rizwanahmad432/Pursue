'use client';

import { useQuery } from '@tanstack/react-query';
import { searchProfessors } from '@/lib/professor-api';
import type { SearchProfessorsQuery, SearchProfessorsResponse } from '@/types/professor';

export const PROFESSORS_QUERY_KEY = 'professors';

export function useProfessors(params: SearchProfessorsQuery) {
  return useQuery<SearchProfessorsResponse, Error>({
    queryKey: [PROFESSORS_QUERY_KEY, params],
    queryFn: () => searchProfessors(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
    placeholderData: (previousData) => previousData,
  });
}
