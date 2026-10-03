import axios from 'axios';
import { apiClient } from './api-client';
import type { Education, Experience, Project, Publication } from '@/types/profile';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export interface PortfolioSettings {
  slug: string | null;
  portfolioSlug: string | null;
  isPortfolioPublished: boolean;
  selectedPortfolioThemeId?: string | null;
}

export interface UpdatePortfolioSettingsPayload {
  slug?: string;
  isPortfolioPublished?: boolean;
}

export interface ThemeItem {
  id: string;
  name: string;
  type: string;
  previewImageUrl?: string | null;
  isDefault: boolean;
}

export interface PublicPortfolioData {
  id: string;
  name: string;
  email: string;
  portfolioSlug: string | null;
  isPortfolioPublished: boolean;
  selectedPortfolioTheme?: {
    id: string;
    name: string;
    type: string;
  } | null;
  profile: {
    headline?: string | null;
    bio?: string | null;
    photoUrl?: string | null;
    linkedinUrl?: string | null;
    githubUrl?: string | null;
    websiteUrl?: string | null;
    skills: string[];
    education: Education[];
    experience: Experience[];
    projects: Project[];
    publications: Publication[];
  } | null;
}

export async function fetchPortfolioSettings(): Promise<PortfolioSettings> {
  const res = await apiClient.get<PortfolioSettings>('/portfolio/settings');
  return res.data;
}

export async function updatePortfolioSettings(
  payload: UpdatePortfolioSettingsPayload
): Promise<PortfolioSettings> {
  const res = await apiClient.patch<PortfolioSettings>('/portfolio/settings', payload);
  return res.data;
}

export async function fetchThemes(type?: 'cv' | 'portfolio'): Promise<ThemeItem[]> {
  const url = type ? `/themes?type=${type}` : '/themes';
  const res = await apiClient.get<ThemeItem[]>(url);
  return res.data;
}

export async function selectTheme(
  themeId: string,
  type: 'cv' | 'portfolio'
): Promise<{ success: boolean; message: string }> {
  const res = await apiClient.post<{ success: boolean; message: string }>('/themes/select', {
    themeId,
    type,
  });
  return res.data;
}

export async function fetchPublicPortfolio(slug: string): Promise<PublicPortfolioData> {
  const res = await axios.get<PublicPortfolioData>(`${API_BASE_URL}/portfolio/p/${slug}`);
  return res.data;
}
