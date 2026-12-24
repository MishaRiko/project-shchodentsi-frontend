'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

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

  const isPrivateRoute = matchesRoute(pathname, PRIVATE_ROUTES);
  const isAuthRoute = matchesRoute(pathname, AUTH_ROUTES);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (isLoading) return;

    if (isPrivateRoute && !isAuthenticated) {
      router.replace('/auth/login');
      return;
    }

    if (isAuthRoute && isAuthenticated) {
      router.replace('/');
    }
  }, [
    isLoading,
    isAuthenticated,
    isPrivateRoute,
    isAuthRoute,
    pathname,
    router,
  ]);

  if (isPrivateRoute && (isLoading || !isAuthenticated)) {
    return null;
  }

  return <>{children}</>;
}
