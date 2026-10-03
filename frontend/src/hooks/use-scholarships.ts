import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getScholarships,
  getScholarshipPreferences,
  setScholarshipPreferences,
  refreshScholarships,
  markScholarshipRead,
  dismissScholarship,
  generateScholarshipEmail,
  regenerateScholarshipEmail,
  getScholarshipEmailDraft,
  updateScholarshipEmailDraft,
  markScholarshipEmailSent,
  sendScholarshipEmailViaGmail,
} from '@/lib/scholarship-api';
import type {
  ScholarshipMatch,
  ScholarshipPreferences,
  ScholarshipEmailDraft,
} from '@/types/scholarship';
import { useAuthStore } from '@/store/auth-store';
import { toast } from '@/lib/toast';

interface AxiosErrorLike {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

export function useScholarshipPreferences() {
  const { isAuthenticated, accessToken } = useAuthStore();
  const isAuth = Boolean(
    isAuthenticated &&
      accessToken &&
      typeof accessToken === 'string' &&
      accessToken.trim().length > 0 &&
      accessToken !== 'undefined' &&
      accessToken !== 'null',
  );

  return useQuery<ScholarshipPreferences>({
    queryKey: ['scholarship-preferences'],
    queryFn: getScholarshipPreferences,
    enabled: isAuth,
    staleTime: 60 * 1000,
  });
}

export function useSetScholarshipPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (degreeLevels: string[]) => setScholarshipPreferences(degreeLevels),
    onSuccess: (data) => {
      queryClient.setQueryData(['scholarship-preferences'], data);
      queryClient.invalidateQueries({ queryKey: ['scholarship-preferences'] });
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      toast.success('Scholarship preferences saved successfully!');
    },
    onError: (err: unknown) => {
      const axiosErr = err as AxiosErrorLike;
      const msg =
        axiosErr?.response?.data?.message ||
        axiosErr?.message ||
        'Failed to save scholarship preferences';
      toast.error(msg, 'Preference Error');
    },
  });
}

export function useScholarships(includeDismissed = false) {
  const { isAuthenticated, accessToken } = useAuthStore();
  const isAuth = Boolean(
    isAuthenticated &&
      accessToken &&
      typeof accessToken === 'string' &&
      accessToken.trim().length > 0 &&
      accessToken !== 'undefined' &&
      accessToken !== 'null',
  );

  return useQuery<ScholarshipMatch[]>({
    queryKey: ['scholarships', includeDismissed],
    queryFn: () => getScholarships(includeDismissed),
    enabled: isAuth,
    refetchInterval: 60 * 1000,
    staleTime: 30 * 1000,
  });
}

export function useRefreshScholarships() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: refreshScholarships,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      if (data?.count && data.count > 0) {
        toast.success(
          `Found ${data.count} new scholarship match${data.count === 1 ? '' : 'es'}!`,
        );
      } else {
        toast.info('Scholarships are up to date. No new matches found right now.');
      }
    },
    onError: (err: unknown) => {
      const axiosErr = err as AxiosErrorLike;
      const msg =
        axiosErr?.response?.data?.message ||
        axiosErr?.message ||
        'Failed to search scholarships';
      toast.error(msg, 'Search Error');
    },
  });
}

export function useMarkScholarshipRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markScholarshipRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
    },
  });
}

export function useDismissScholarship() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dismissScholarship(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
    },
  });
}

// ─── Scholarship Application Email Hooks ────────────────────────────────────

export function useGenerateScholarshipEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scholarshipMatchId: string) =>
      generateScholarshipEmail(scholarshipMatchId),
    onSuccess: (data) => {
      queryClient.setQueryData(['scholarship-email-draft', data.id], data);
    },
  });
}

export function useRegenerateScholarshipEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (draftId: string) => regenerateScholarshipEmail(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['scholarship-email-draft', data.id], data);
      toast.success('Scholarship email regenerated with new variation!');
    },
    onError: (err: unknown) => {
      const axiosErr = err as AxiosErrorLike;
      const msg =
        axiosErr?.response?.data?.message ||
        axiosErr?.message ||
        'Failed to regenerate scholarship email';
      toast.error(msg, 'Regeneration Error');
    },
  });
}

export function useScholarshipEmailDraft(draftId?: string) {
  const { isAuthenticated, accessToken } = useAuthStore();
  const isAuth = Boolean(
    isAuthenticated &&
      accessToken &&
      typeof accessToken === 'string' &&
      accessToken.trim().length > 0 &&
      accessToken !== 'undefined' &&
      accessToken !== 'null' &&
      draftId,
  );

  return useQuery<ScholarshipEmailDraft>({
    queryKey: ['scholarship-email-draft', draftId],
    queryFn: () => getScholarshipEmailDraft(draftId!),
    enabled: isAuth,
  });
}

export function useUpdateScholarshipEmailDraft() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      draftId,
      data,
    }: {
      draftId: string;
      data: { subject?: string; body?: string };
    }) => updateScholarshipEmailDraft(draftId, data),
    onSuccess: (data) => {
      queryClient.setQueryData(['scholarship-email-draft', data.id], data);
      toast.success('Scholarship email draft saved successfully');
    },
    onError: (err: unknown) => {
      const axiosErr = err as AxiosErrorLike;
      const msg =
        axiosErr?.response?.data?.message ||
        axiosErr?.message ||
        'Failed to save scholarship email draft';
      toast.error(msg, 'Save Error');
    },
  });
}

export function useMarkScholarshipEmailSent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (draftId: string) => markScholarshipEmailSent(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['scholarship-email-draft', data.id], data);
      toast.success('Scholarship application marked as sent manually');
    },
    onError: (err: unknown) => {
      const axiosErr = err as AxiosErrorLike;
      const msg =
        axiosErr?.response?.data?.message ||
        axiosErr?.message ||
        'Failed to update status';
      toast.error(msg, 'Status Error');
    },
  });
}

export function useSendScholarshipEmailViaGmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ draftId, to }: { draftId: string; to: string }) =>
      sendScholarshipEmailViaGmail(draftId, to),
    onSuccess: (data) => {
      queryClient.setQueryData(['scholarship-email-draft', data.draft.id], data.draft);
      toast.success('Scholarship application email sent via Gmail!', 'Email Sent');
    },
    onError: (err: unknown) => {
      const axiosErr = err as AxiosErrorLike;
      const msg =
        axiosErr?.response?.data?.message ||
        axiosErr?.message ||
        'Failed to send via Gmail. Please check recipient email and Gmail connection.';
      toast.error(msg, 'Gmail Error');
    },
  });
}
