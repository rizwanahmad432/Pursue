import { apiClient } from './api-client';

export interface CvPreviewResponse {
  html: string;
}

export async function fetchCvPreview(): Promise<CvPreviewResponse> {
  const res = await apiClient.get<CvPreviewResponse>('/cv/preview');
  return res.data;
}

export async function downloadCvPdf(filename = 'academic-cv.pdf'): Promise<void> {
  const res = await apiClient.get('/cv/download', {
    responseType: 'blob',
  });

  const blob = new Blob([res.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
