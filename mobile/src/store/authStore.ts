import { create } from 'zustand';
import { fetchCurrentUser, logoutUser, type AuthResponse, type UserProfile } from '@/api/auth';
import { registerSessionExpiredHandler } from '@/api/client';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '@/lib/tokenStorage';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  user: UserProfile | null;
  hasBootstrapped: boolean;
  bootstrap: () => Promise<void>;
  setSession: (auth: AuthResponse) => Promise<void>;
  setUser: (user: UserProfile) => void;
  logout: () => Promise<void>;
  clearSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const clearSession = async () => {
    await clearTokens();
    set({ status: 'unauthenticated', user: null, hasBootstrapped: true });
  };

  registerSessionExpiredHandler(() => {
    void clearSession();
  });

  return {
    status: 'loading',
    user: null,
    hasBootstrapped: false,

    bootstrap: async () => {
      if (get().hasBootstrapped) {
        return;
      }
      set({ status: 'loading', hasBootstrapped: true });
      try {
        const [accessToken, refreshToken] = await Promise.all([
          getAccessToken(),
          getRefreshToken(),
        ]);
        if (!accessToken && !refreshToken) {
          set({ status: 'unauthenticated', user: null });
          return;
        }
        const profile = await fetchCurrentUser();
        set({ status: 'authenticated', user: profile });
      } catch {
        await clearTokens();
        set({ status: 'unauthenticated', user: null });
      }
    },

    setSession: async (auth: AuthResponse) => {
      await saveTokens(auth.accessToken, auth.refreshToken);
      set({ status: 'authenticated', user: auth.user, hasBootstrapped: true });
    },

    setUser: (user: UserProfile) => {
      set({ user });
    },

    logout: async () => {
      try {
        const refreshToken = await getRefreshToken();
        await logoutUser(refreshToken);
      } catch {
        // Always clear local credentials even if the network call fails.
      } finally {
        await clearTokens();
        set({ status: 'unauthenticated', user: null });
      }
    },

    clearSession,
  };
});
