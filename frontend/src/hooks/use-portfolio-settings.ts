'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchPortfolioSettings,
  updatePortfolioSettings,
  type PortfolioSettings,
  type UpdatePortfolioSettingsPayload,
} from '@/lib/portfolio-api';

export const PORTFOLIO_SETTINGS_QUERY_KEY = ['portfolio-settings'] as const;

export function usePortfolioSettings() {
  return useQuery<PortfolioSettings, Error>({
    queryKey: PORTFOLIO_SETTINGS_QUERY_KEY,
    queryFn: fetchPortfolioSettings,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

export function useUpdatePortfolioSettings() {
  const queryClient = useQueryClient();

  return useMutation<PortfolioSettings, Error, UpdatePortfolioSettingsPayload>({
    mutationFn: (payload: UpdatePortfolioSettingsPayload) =>
      updatePortfolioSettings(payload),
    onSuccess: (updatedData) => {
      queryClient.setQueryData(PORTFOLIO_SETTINGS_QUERY_KEY, updatedData);
      queryClient.invalidateQueries({ queryKey: PORTFOLIO_SETTINGS_QUERY_KEY });
    },
  });
}
