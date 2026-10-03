import { apiClient } from './api-client';
import type {
  OutreachDraft,
  OutreachListResponse,
  UpdateOutreachPayload,
} from '@/types/outreach';

/**
 * Generates a new personalized email draft for a chosen professor.
 */
export async function generateOutreachDraft(
  professorId: string,
): Promise<OutreachDraft> {
  const res = await apiClient.post<OutreachDraft>('/outreach/generate', {
    professorId,
  });
  return res.data;
}

/**
 * Re-generates an existing email draft with a fresh angle.
 */
export async function regenerateOutreachDraft(
  id: string,
): Promise<OutreachDraft> {
  const res = await apiClient.post<OutreachDraft>(`/outreach/${id}/regenerate`);
  return res.data;
}

/**
 * Saves student edits to subject and body.
 */
export async function updateOutreachDraft(
  id: string,
  payload: UpdateOutreachPayload,
): Promise<OutreachDraft> {
  const res = await apiClient.patch<OutreachDraft>(`/outreach/${id}`, payload);
  return res.data;
}

/**
 * Retrieves a single outreach draft by ID.
 */
export async function getOutreachDraft(id: string): Promise<OutreachDraft> {
  const res = await apiClient.get<OutreachDraft>(`/outreach/${id}`);
  return res.data;
}

/**
 * Marks an outreach draft as sent (manual fallback).
 */
export async function markOutreachSent(id: string): Promise<OutreachDraft> {
  const res = await apiClient.post<OutreachDraft>(`/outreach/${id}/mark-sent`);
  return res.data;
}

/**
 * Sends the email draft directly from the student's connected Gmail account.
 */
export async function sendViaGmail(id: string): Promise<OutreachDraft> {
  const res = await apiClient.post<OutreachDraft>(`/outreach/${id}/send-via-gmail`);
  return res.data;
}

/**
 * Fetches the student's outreach pipeline entries and status summary counts.
 */
export async function listOutreach(status?: string): Promise<OutreachListResponse> {
  const res = await apiClient.get<OutreachListResponse>('/outreach', {
    params: status && status !== 'all' ? { status } : undefined,
  });
  return res.data;
}

/**
 * Manually marks an outreach email as replied.
 */
export async function markOutreachReplied(id: string): Promise<OutreachDraft> {
  const res = await apiClient.post<OutreachDraft>(`/outreach/${id}/mark-replied`);
  return res.data;
}

/**
 * Manually marks an outreach email as no response.
 */
export async function markOutreachNoResponse(id: string): Promise<OutreachDraft> {
  const res = await apiClient.post<OutreachDraft>(`/outreach/${id}/mark-no-response`);
  return res.data;
}

/**
 * Marks a follow-up email as sent, refreshing the follow-up timer.
 */
export async function markOutreachFollowUpSent(id: string): Promise<OutreachDraft> {
  const res = await apiClient.post<OutreachDraft>(
    `/outreach/${id}/mark-follow-up-sent`,
  );
  return res.data;
}
