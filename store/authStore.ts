import { create } from 'zustand';
import type { SessionResponse, User } from '@/types/user';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  clearAuth: () => void;
  checkSession: () => Promise<boolean>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: user =>
    set({
      user,
      isAuthenticated: Boolean(user),
      isLoading: false,
    }),

  clearAuth: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    }),

  checkSession: async () => {
    set({ isLoading: true });

    try {
      const response = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });

      if (!response.ok) {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return false;
      }

      const data: Partial<SessionResponse> | null = await response
        .json()
        .catch(() => null);

      if (!data?.user) {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return false;
      }

      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
      return false;
    }
  },

  logout: async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
      });
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },
}));
