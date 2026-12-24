import { create } from 'zustand';
import type { SessionResponse, User } from '@/types/user';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionError: string | null;
  setUser: (user: User | null) => void;
  clearAuth: () => void;
  checkSession: () => Promise<boolean>;
  logout: () => Promise<void>;
}

let inFlightSessionCheck: Promise<boolean> | null = null;

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  sessionError: null,

  setUser: user =>
    set({
      user,
      isAuthenticated: Boolean(user),
      isLoading: false,
      sessionError: null,
    }),

  clearAuth: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      sessionError: null,
    }),

  checkSession: () => {
    if (inFlightSessionCheck) {
      return inFlightSessionCheck;
    }

    set({ isLoading: true, sessionError: null });

    inFlightSessionCheck = (async () => {
      try {
        const response = await fetch('/api/auth/session', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });

        if (response.status === 401 || response.status === 403) {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            sessionError: null,
          });
          return false;
        }

        if (!response.ok) {
          const errorBody = await response.json().catch(() => null);
          const message =
            typeof errorBody?.message === 'string'
              ? errorBody.message
              : 'Сервер тимчасово недоступний. Спробуйте пізніше.';

          set({
            isLoading: false,
            sessionError: message,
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
            sessionError: null,
          });
          return false;
        }

        set({
          user: data.user,
          isAuthenticated: true,
          isLoading: false,
          sessionError: null,
        });
        return true;
      } catch {
        set({
          isLoading: false,
          sessionError:
            'Не вдалося підключитися до сервера. Перевірте інтернет-з’єднання.',
        });
        return false;
      } finally {
        inFlightSessionCheck = null;
      }
    })();

    return inFlightSessionCheck;
  },

  logout: async () => {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const message =
        typeof errorBody?.message === 'string'
          ? errorBody.message
          : 'Не вдалося вийти з акаунта. Спробуйте ще раз.';
      throw new Error(message);
    }

    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      sessionError: null,
    });
  },
}));
