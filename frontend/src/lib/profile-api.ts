import { apiClient } from './api-client';
import type {
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
  Project,
  ProjectPayload,
  Publication,
  PublicationPayload,
  StudentProfileData,
  UpdateBasicInfoPayload,
} from '@/types/profile';

export async function fetchProfile(): Promise<StudentProfileData> {
  const res = await apiClient.get<StudentProfileData>('/profile');
  return res.data;
}

export async function updateBasicInfo(
  payload: UpdateBasicInfoPayload
): Promise<StudentProfileData> {
  const res = await apiClient.patch<StudentProfileData>(
    '/profile/basic-info',
    payload
  );
  return res.data;
}

export async function updateApplicationPreferences(
  payload: import('@/types/profile').UpdateApplicationPreferencesPayload
): Promise<StudentProfileData> {
  const res = await apiClient.patch<StudentProfileData>(
    '/profile/application-preferences',
    payload
  );
  return res.data;
}

export async function updateCurrentStep(
  step: number
): Promise<StudentProfileData> {
  const res = await apiClient.patch<StudentProfileData>('/profile/step', {
    step,
  });
  return res.data;
}

// ─── Education ───────────────────────────────────────────────────────────────

export async function createEducation(
  payload: EducationPayload
): Promise<Education> {
  const res = await apiClient.post<Education>('/profile/education', payload);
  return res.data;
}

export async function updateEducation(
  id: string,
  payload: Partial<EducationPayload>
): Promise<Education> {
  const res = await apiClient.patch<Education>(
    `/profile/education/${id}`,
    payload
  );
  return res.data;
}

export async function deleteEducation(id: string): Promise<Education> {
  const res = await apiClient.delete<Education>(`/profile/education/${id}`);
  return res.data;
}

// ─── Experience ──────────────────────────────────────────────────────────────

export async function createExperience(
  payload: ExperiencePayload
): Promise<Experience> {
  const res = await apiClient.post<Experience>('/profile/experience', payload);
  return res.data;
}

export async function updateExperience(
  id: string,
  payload: Partial<ExperiencePayload>
): Promise<Experience> {
  const res = await apiClient.patch<Experience>(
    `/profile/experience/${id}`,
    payload
  );
  return res.data;
}

export async function deleteExperience(id: string): Promise<Experience> {
  const res = await apiClient.delete<Experience>(`/profile/experience/${id}`);
  return res.data;
}

// ─── Projects ────────────────────────────────────────────────────────────────

export async function createProject(
  payload: ProjectPayload
): Promise<Project> {
  const res = await apiClient.post<Project>('/profile/projects', payload);
  return res.data;
}

export async function updateProject(
  id: string,
  payload: Partial<ProjectPayload>
): Promise<Project> {
  const res = await apiClient.patch<Project>(
    `/profile/projects/${id}`,
    payload
  );
  return res.data;
}

export async function deleteProject(id: string): Promise<Project> {
  const res = await apiClient.delete<Project>(`/profile/projects/${id}`);
  return res.data;
}

// ─── Publications ────────────────────────────────────────────────────────────

export async function createPublication(
  payload: PublicationPayload
): Promise<Publication> {
  const res = await apiClient.post<Publication>(
    '/profile/publications',
    payload
  );
  return res.data;
}

export async function updatePublication(
  id: string,
  payload: Partial<PublicationPayload>
): Promise<Publication> {
  const res = await apiClient.patch<Publication>(
    `/profile/publications/${id}`,
    payload
  );
  return res.data;
}

export async function deletePublication(id: string): Promise<Publication> {
  const res = await apiClient.delete<Publication>(
    `/profile/publications/${id}`
  );
  return res.data;
}

// ─── Photo & CV Upload / Preference ──────────────────────────────────────────

export async function uploadPhoto(file: File): Promise<{ photoUrl: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post<{ photoUrl: string }>(
    '/profile/upload-photo',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return res.data;
}

export async function uploadCv(file: File): Promise<{ uploadedCvUrl: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post<{ uploadedCvUrl: string }>(
    '/profile/upload-cv',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return res.data;
}

export async function updateCvPreference(
  useUploadedCv: boolean
): Promise<{ useUploadedCv: boolean }> {
  const res = await apiClient.patch<{ useUploadedCv: boolean }>(
    '/profile/cv-preference',
    { useUploadedCv }
  );
  return res.data;
}

export async function deleteUploadedCv(): Promise<{ message: string }> {
  const res = await apiClient.delete<{ message: string }>('/profile/uploaded-cv');
  return res.data;
}

export async function clearProfileCv(
  deleteUploaded = false
): Promise<{ message: string }> {
  const res = await apiClient.delete<{ message: string }>(
    `/profile/profile-cv?deleteUploaded=${deleteUploaded}`
  );
  return res.data;
}

// ─── AI CV Parsing & Import ──────────────────────────────────────────────────

export async function parseUploadedCv(
  file?: File
): Promise<import('@/types/profile').ParsedCvData> {
  let res;
  if (file) {
    const formData = new FormData();
    formData.append('file', file);
    res = await apiClient.post<import('@/types/profile').ParsedCvData>(
      '/profile/parse-uploaded-cv',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
  } else {
    res = await apiClient.post<import('@/types/profile').ParsedCvData>(
      '/profile/parse-uploaded-cv'
    );
  }
  return res.data;
}

export async function importParsedCv(
  data: import('@/types/profile').ParsedCvData
): Promise<StudentProfileData> {
  const res = await apiClient.post<StudentProfileData>(
    '/profile/import-parsed-cv',
    data
  );
  return res.data;
}

