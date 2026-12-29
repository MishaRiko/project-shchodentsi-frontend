'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import s from './AuthProvider.module.css';

const PRIVATE_ROUTES = ['/profile', '/articles/create', '/articles/edit'];
const AUTH_ROUTES = ['/auth/login', '/auth/register'];

function matchesRoute(pathname: string, routes: readonly string[]): boolean {
  return routes.some(
    route => pathname === route || pathname.startsWith(`${route}/`)
  );
}

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const checkSession = useAuthStore(state => state.checkSession);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isLoading = useAuthStore(state => state.isLoading);
  const sessionError = useAuthStore(state => state.sessionError);

  const isPrivateRoute = matchesRoute(pathname, PRIVATE_ROUTES);
  const isAuthRoute = matchesRoute(pathname, AUTH_ROUTES);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (isLoading || sessionError) return;

    if (isPrivateRoute && !isAuthenticated) {
      router.replace('/auth/login');
      return;
    }

    if (isAuthRoute && isAuthenticated) {
      router.replace(pathname === '/auth/login' ? '/profile' : '/');
    }
  }, [
    isLoading,
    sessionError,
    isAuthenticated,
    isPrivateRoute,
    isAuthRoute,
    pathname,
    router,
  ]);

  if (isPrivateRoute) {
    if (isLoading) {
      return null;
    }

    if (sessionError) {
      return (
        <section className={s.errorSection} role="alert">
          <div className="container">
            <h2 className={s.errorTitle}>Не вдалося перевірити сесію</h2>
            <p className={s.errorMessage}>{sessionError}</p>
            <button
              type="button"
              className={s.retryButton}
              onClick={() => void checkSession()}
            >
              Спробувати ще раз
            </button>
          </div>
        </section>
      );
    }

    if (!isAuthenticated) {
      return null;
    }
  }

  return <>{children}</>;
}
