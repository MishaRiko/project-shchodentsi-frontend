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
let activeSessionController: AbortController | null = null;
let sessionGeneration = 0;

function cancelActiveSessionCheck() {
  sessionGeneration += 1;
  if (activeSessionController) {
    activeSessionController.abort();
    activeSessionController = null;
  }
  inFlightSessionCheck = null;
}

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  sessionError: null,

  setUser: user => {
    cancelActiveSessionCheck();
    set({
      user,
      isAuthenticated: Boolean(user),
      isLoading: false,
      sessionError: null,
    });
  },

  clearAuth: () => {
    cancelActiveSessionCheck();
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      sessionError: null,
    });
  },

  checkSession: () => {
    if (inFlightSessionCheck) {
      return inFlightSessionCheck;
    }

    const requestGeneration = ++sessionGeneration;
    const controller = new AbortController();
    activeSessionController = controller;

    set({ isLoading: true, sessionError: null });

    inFlightSessionCheck = (async () => {
      try {
        const response = await fetch('/api/auth/session', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
          signal: controller.signal,
        });

        // Игнорируем результат, если за время запроса был вызван logout или setUser
        if (requestGeneration !== sessionGeneration) {
          return false;
        }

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

        if (requestGeneration !== sessionGeneration) {
          return false;
        }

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
      } catch (error) {
        if (
          requestGeneration !== sessionGeneration ||
          (error instanceof DOMException && error.name === 'AbortError')
        ) {
          return false;
        }

        set({
          isLoading: false,
          sessionError:
            'Не вдалося підключитися до сервера. Перевірте інтернет-з’єднання.',
        });
        return false;
      } finally {
        if (requestGeneration === sessionGeneration) {
          activeSessionController = null;
          inFlightSessionCheck = null;
        }
      }
    })();

    return inFlightSessionCheck;
  },

  logout: async () => {
    cancelActiveSessionCheck();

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

    cancelActiveSessionCheck();
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      sessionError: null,
    });
  },
}));
