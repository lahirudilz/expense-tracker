import axios from 'axios';
import { z } from 'zod';
import { apiClient } from '@/api/client';
import { env } from '@/lib/env';

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string(),
  currencyCode: z.string().length(3),
  timezone: z.string(),
  locale: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  tokenType: z.string(),
  expiresIn: z.number(),
  user: UserProfileSchema,
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  fullName: string;
  currencyCode: string;
  timezone: string;
}

const publicAuthClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export async function registerUser(input: RegisterInput): Promise<AuthResponse> {
  const response = await publicAuthClient.post('/auth/register', input);
  return AuthResponseSchema.parse(response.data);
}

export async function loginUser(input: LoginInput): Promise<AuthResponse> {
  const response = await publicAuthClient.post('/auth/login', input);
  return AuthResponseSchema.parse(response.data);
}

export async function logoutUser(refreshToken: string | null): Promise<void> {
  await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : {});
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const response = await apiClient.get('/users/me');
  return UserProfileSchema.parse(response.data);
}

export async function updateCurrentUser(input: UpdateProfileInput): Promise<UserProfile> {
  const response = await apiClient.put('/users/me', input);
  return UserProfileSchema.parse(response.data);
}
