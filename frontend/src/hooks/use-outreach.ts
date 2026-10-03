import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  generateOutreachDraft,
  regenerateOutreachDraft,
  updateOutreachDraft,
  getOutreachDraft,
  markOutreachSent,
  sendViaGmail,
  listOutreach,
  markOutreachReplied,
  markOutreachNoResponse,
  markOutreachFollowUpSent,
} from '@/lib/outreach-api';
import type { OutreachListResponse, UpdateOutreachPayload } from '@/types/outreach';

export function useOutreachDraft(id: string | null | undefined) {
  return useQuery({
    queryKey: ['outreach-draft', id],
    queryFn: () => getOutreachDraft(id!),
    enabled: Boolean(id && id.trim().length > 0),
    staleTime: 5 * 60 * 1000,
  });
}

export function useGenerateDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (professorId: string) => generateOutreachDraft(professorId),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}

export function useRegenerateDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => regenerateOutreachDraft(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}

export function useUpdateDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateOutreachPayload }) =>
      updateOutreachDraft(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}

export function useMarkSent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => markOutreachSent(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}

export function useSendViaGmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => sendViaGmail(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}

export function useOutreachList(
  status?: string,
  options?: { refetchInterval?: number },
) {
  return useQuery<OutreachListResponse>({
    queryKey: ['outreach-list', status || 'all'],
    queryFn: () => listOutreach(status),
    refetchInterval: options?.refetchInterval ?? 20000,
    refetchIntervalInBackground: false,
  });
}

export function useMarkReplied() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => markOutreachReplied(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}

export function useMarkNoResponse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => markOutreachNoResponse(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}

export function useMarkFollowUpSent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draftId: string) => markOutreachFollowUpSent(draftId),
    onSuccess: (data) => {
      queryClient.setQueryData(['outreach-draft', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['outreach-list'] });
    },
  });
}
