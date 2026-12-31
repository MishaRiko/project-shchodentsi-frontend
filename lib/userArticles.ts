import type { PaginatedArticles, ProfileTab } from '@/types/userArticles';

export const PROFILE_PER_PAGE = 6;

export class UnauthorizedError extends Error {
  constructor() {
    super('Unauthorized');
    this.name = 'UnauthorizedError';
  }
}

export async function fetchUserArticles(
  tab: ProfileTab,
  page: number
): Promise<PaginatedArticles> {
  const path = tab === 'own' ? 'articles' : 'saved-articles';
  const url = `/api/users/me/${path}?page=${page}&perPage=${PROFILE_PER_PAGE}`;

  let res = await fetch(url);

  if (res.status === 401) {
    // Access-токен міг прострочитися: /api/auth/session оновлює cookies
    const session = await fetch('/api/auth/session', { cache: 'no-store' });
    const body = session.ok ? await session.json() : null;

    if (body?.user) res = await fetch(url);
    else if (session.ok) throw new UnauthorizedError();
  }

  if (res.status === 401) throw new UnauthorizedError();

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? 'Не вдалося завантажити статті');
  }

  return res.json();
}
