import { useQuery } from '@tanstack/react-query';
import { fetchBackendHealth, type HealthResponse } from '@/api/health';

export function useBackendHealth() {
  return useQuery<HealthResponse, Error>({
    queryKey: ['system', 'health'],
    queryFn: fetchBackendHealth,
    retry: 1,
    staleTime: 10_000,
  });
}
