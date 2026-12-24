import { NextResponse, type NextRequest } from 'next/server';

const PRIVATE_ROUTES = ['/profile', '/articles/create', '/articles/edit'];
const AUTH_ROUTES = ['/auth/login', '/auth/register'];

function matchesRoute(pathname: string, routes: readonly string[]): boolean {
  return routes.some(
    route => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasSessionCookie =
    request.cookies.has('sessionId') &&
    (request.cookies.has('refreshToken') || request.cookies.has('accessToken'));

  if (matchesRoute(pathname, PRIVATE_ROUTES) && !hasSessionCookie) {
    const loginUrl = new URL('/auth/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (matchesRoute(pathname, AUTH_ROUTES) && hasSessionCookie) {
    const homeUrl = new URL('/', request.url);
    return NextResponse.redirect(homeUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/profile/:path*',
    '/articles/create/:path*',
    '/articles/edit/:path*',
    '/auth/login',
    '/auth/register',
  ],
};
