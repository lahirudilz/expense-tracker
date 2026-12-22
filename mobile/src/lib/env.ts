import { z } from 'zod';

const ApiUrlSchema = z.string().url().refine(
  (value) => value.startsWith('http://') || value.startsWith('https://'),
  'API URL must use http:// or https://',
);

const rawApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

function resolveApiBaseUrl(): string {
  if (!rawApiUrl) {
    return 'http://localhost:8080/api/v1';
  }
  const normalized = rawApiUrl.replace(/\/+$/, '');
  const parsed = ApiUrlSchema.safeParse(normalized);
  if (!parsed.success) {
    throw new Error(`Invalid EXPO_PUBLIC_API_URL configuration: ${rawApiUrl}`);
  }
  return parsed.data;
}

export const env = {
  apiBaseUrl: resolveApiBaseUrl(),
  isApiUrlExplicitlyConfigured: Boolean(rawApiUrl),
} as const;
