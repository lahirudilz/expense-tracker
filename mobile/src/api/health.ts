import { z } from 'zod';
import { apiClient } from '@/api/client';

export const HealthResponseSchema = z.object({
  status: z.enum(['UP', 'DEGRADED']),
  service: z.string(),
  version: z.string(),
  database: z.enum(['UP', 'DOWN']),
  timestamp: z.string(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export async function fetchBackendHealth(): Promise<HealthResponse> {
  const response = await apiClient.get('/health');
  return HealthResponseSchema.parse(response.data);
}
