'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

const PRIVATE_ROUTES = ['/profile', '/articles/create', '/articles/edit'];
const AUTH_ROUTES = ['/auth/login', '/auth/register'];

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const checkSession = useAuthStore(state => state.checkSession);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isLoading = useAuthStore(state => state.isLoading);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (isLoading) return;

    const isPrivateRoute = PRIVATE_ROUTES.some(
      route => pathname === route || pathname.startsWith(`${route}/`)
    );

    if (isPrivateRoute && !isAuthenticated) {
      router.replace('/auth/login');
      return;
    }

    const isAuthRoute = AUTH_ROUTES.some(
      route => pathname === route || pathname.startsWith(`${route}/`)
    );

    if (isAuthRoute && isAuthenticated) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  return <>{children}</>;
}
