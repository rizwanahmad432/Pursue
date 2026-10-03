import { apiClient } from './api-client';
import type {
  ScholarshipMatch,
  ScholarshipPreferences,
  ScholarshipEmailDraft,
  RefreshScholarshipsResponse,
} from '@/types/scholarship';

export async function getScholarships(includeDismissed = false): Promise<ScholarshipMatch[]> {
  const params = includeDismissed ? { includeDismissed: 'true' } : {};
  const res = await apiClient.get<ScholarshipMatch[]>('/scholarships', { params });
  return res.data;
}

export async function getScholarshipPreferences(): Promise<ScholarshipPreferences> {
  const res = await apiClient.get<ScholarshipPreferences>('/scholarships/preferences');
  return res.data;
}

export async function setScholarshipPreferences(
  degreeLevels: string[],
): Promise<ScholarshipPreferences> {
  const res = await apiClient.post<ScholarshipPreferences>('/scholarships/preferences', {
    degreeLevels,
  });
  return res.data;
}

export async function refreshScholarships(): Promise<RefreshScholarshipsResponse> {
  const res = await apiClient.post<RefreshScholarshipsResponse>('/scholarships/refresh');
  return res.data;
}

export async function markScholarshipRead(id: string): Promise<ScholarshipMatch> {
  const res = await apiClient.post<ScholarshipMatch>(`/scholarships/${encodeURIComponent(id)}/mark-read`);
  return res.data;
}

export async function dismissScholarship(id: string): Promise<ScholarshipMatch> {
  const res = await apiClient.post<ScholarshipMatch>(`/scholarships/${encodeURIComponent(id)}/dismiss`);
  return res.data;
}

// ─── Scholarship Application Email Drafts ───────────────────────────────────

export async function generateScholarshipEmail(
  scholarshipMatchId: string,
): Promise<ScholarshipEmailDraft> {
  const res = await apiClient.post<ScholarshipEmailDraft>(
    `/scholarships/${encodeURIComponent(scholarshipMatchId)}/generate-email`,
  );
  return res.data;
}

export async function regenerateScholarshipEmail(draftId: string): Promise<ScholarshipEmailDraft> {
  const res = await apiClient.post<ScholarshipEmailDraft>(
    `/scholarships/email/${encodeURIComponent(draftId)}/regenerate`,
  );
  return res.data;
}

export async function getScholarshipEmailDraft(draftId: string): Promise<ScholarshipEmailDraft> {
  const res = await apiClient.get<ScholarshipEmailDraft>(
    `/scholarships/email/${encodeURIComponent(draftId)}`,
  );
  return res.data;
}

export async function updateScholarshipEmailDraft(
  draftId: string,
  data: { subject?: string; body?: string },
): Promise<ScholarshipEmailDraft> {
  const res = await apiClient.patch<ScholarshipEmailDraft>(
    `/scholarships/email/${encodeURIComponent(draftId)}`,
    data,
  );
  return res.data;
}

export async function markScholarshipEmailSent(draftId: string): Promise<ScholarshipEmailDraft> {
  const res = await apiClient.post<ScholarshipEmailDraft>(
    `/scholarships/email/${encodeURIComponent(draftId)}/mark-sent`,
  );
  return res.data;
}

export async function sendScholarshipEmailViaGmail(
  draftId: string,
  to: string,
): Promise<{ message: string; draft: ScholarshipEmailDraft }> {
  const res = await apiClient.post<{ message: string; draft: ScholarshipEmailDraft }>(
    `/scholarships/email/${encodeURIComponent(draftId)}/send-via-gmail`,
    { to },
  );
  return res.data;
}
