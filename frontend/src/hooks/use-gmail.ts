import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export interface GmailStatusResponse {
  isGmailConnected: boolean;
}

export function useGmailStatus() {
  return useQuery<GmailStatusResponse>({
    queryKey: ['gmail-status'],
    queryFn: async () => {
      const res = await apiClient.get<GmailStatusResponse>('/gmail/status');
      return res.data;
    },
    staleTime: 30 * 1000,
  });
}

/**
 * Connect Gmail helper:
 * Since our SPA authenticates with a Bearer JWT stored in client-side storage,
 * a direct browser location change wouldn't include the Authorization header.
 * We call GET /gmail/connect?redirect=false with the Bearer token, which returns
 * { url: string }, then perform the full browser redirect to Google's consent screen.
 */
export async function connectGmail(returnUrl: string = '/connect-gmail'): Promise<void> {
  const queryParam = returnUrl ? `&returnUrl=${encodeURIComponent(returnUrl)}` : '';
  try {
    const res = await apiClient.get<{ url: string }>(`/gmail/connect?redirect=false${queryParam}`);
    if (res.data?.url) {
      window.location.href = res.data.url;
      return;
    }
  } catch (err) {
    console.error('Failed to obtain Gmail consent URL:', err);
  }

  // Fallback to direct URL if the API client fails
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
  const directParam = returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : '';
  window.location.href = `${baseUrl}/gmail/connect${directParam}`;
}

export function useDisconnectGmail() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: async () => {
      const res = await apiClient.post<{ success: boolean; message: string }>(
        '/gmail/disconnect',
      );
      return res.data;
    },
    onSuccess: () => {
      if (user) {
        setUser({ ...user, isGmailConnected: false });
      }
      queryClient.invalidateQueries({ queryKey: ['gmail-status'] });
      queryClient.invalidateQueries({ queryKey: ['currentStudent'] });
    },
  });
}
