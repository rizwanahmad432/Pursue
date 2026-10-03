'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchCvPreview, downloadCvPdf } from '@/lib/cv-api';
import {
  fetchPortfolioSettings,
  updatePortfolioSettings,
  fetchThemes,
  selectTheme,
  type UpdatePortfolioSettingsPayload,
} from '@/lib/portfolio-api';

export function useCvStudio() {
  const queryClient = useQueryClient();
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // 1. Fetch CV Preview HTML
  const cvPreviewQuery = useQuery({
    queryKey: ['cv-preview'],
    queryFn: fetchCvPreview,
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 1,
  });

  // 2. Fetch Portfolio Settings (slug, published state)
  const portfolioSettingsQuery = useQuery({
    queryKey: ['portfolio-settings'],
    queryFn: fetchPortfolioSettings,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });

  // 3. Fetch Themes
  const cvThemesQuery = useQuery({
    queryKey: ['themes', 'cv'],
    queryFn: () => fetchThemes('cv'),
    staleTime: 1000 * 60 * 10,
  });

  const portfolioThemesQuery = useQuery({
    queryKey: ['themes', 'portfolio'],
    queryFn: () => fetchThemes('portfolio'),
    staleTime: 1000 * 60 * 10,
  });

  // 4. Update Portfolio Settings Mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (payload: UpdatePortfolioSettingsPayload) =>
      updatePortfolioSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-settings'] });
    },
  });

  // 5. Select Theme Mutation
  const selectThemeMutation = useMutation({
    mutationFn: ({ themeId, type }: { themeId: string; type: 'cv' | 'portfolio' }) =>
      selectTheme(themeId, type),
    onSuccess: (_, vars) => {
      if (vars.type === 'cv') {
        queryClient.invalidateQueries({ queryKey: ['cv-preview'] });
      }
      queryClient.invalidateQueries({ queryKey: ['portfolio-settings'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  // 6. Download PDF Action
  const triggerPdfDownload = async (filename?: string) => {
    try {
      setIsDownloadingPdf(true);
      setDownloadError(null);
      await downloadCvPdf(filename);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to download PDF';
      setDownloadError(msg);
      throw err;
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return {
    // Queries
    cvPreview: cvPreviewQuery.data?.html || '',
    isCvLoading: cvPreviewQuery.isLoading,
    cvError: cvPreviewQuery.error,
    refetchCv: cvPreviewQuery.refetch,

    portfolioSettings: portfolioSettingsQuery.data,
    isSettingsLoading: portfolioSettingsQuery.isLoading,

    cvThemes: cvThemesQuery.data || [],
    portfolioThemes: portfolioThemesQuery.data || [],

    // Mutations
    updateSettingsMutation,
    selectThemeMutation,

    // PDF Download
    triggerPdfDownload,
    isDownloadingPdf,
    downloadError,
  };
}
