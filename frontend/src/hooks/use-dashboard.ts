import { useQuery } from '@tanstack/react-query';
import { getDashboardData } from '@/lib/dashboard-api';
import type { DashboardData } from '@/types/dashboard';
import { useAuthStore } from '@/store/auth-store';

export function useDashboardData() {
  const { isAuthenticated, accessToken } = useAuthStore();
  const isAuth = Boolean(
    isAuthenticated &&
      accessToken &&
      typeof accessToken === 'string' &&
      accessToken.trim().length > 0 &&
      accessToken !== 'undefined' &&
      accessToken !== 'null'
  );

  return useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    enabled: isAuth,
    staleTime: 30 * 1000,
    retry: 2,
  });
}
