import { apiClient } from './api-client';
import type { DashboardData } from '@/types/dashboard';

export async function getDashboardData(): Promise<DashboardData> {
  const res = await apiClient.get<DashboardData>('/dashboard');
  return res.data;
}
