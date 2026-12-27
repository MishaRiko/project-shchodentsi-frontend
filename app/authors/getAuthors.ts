'use server';

import type { Author } from '@/types/author';

type ApiAuthor = {
  _id?: unknown;
  name?: unknown;
  avatar?: unknown;
  avatarUrl?: unknown;
  articlesAmount?: unknown;
};

export async function getAuthors(page: number, perPage: number) {
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    ![6, 9, 12].includes(perPage)
  ) {
    throw new Error('Invalid pagination');
  }

  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    throw new Error('Missing BACKEND_URL');
  }

  const url = new URL('/api/users', backendUrl);
  url.searchParams.set('page', String(page));
  url.searchParams.set('perPage', String(perPage));

  const response = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error('Authors unavailable');
  }

  const data = await response.json();

  if (
    !Array.isArray(data?.users) ||
    data.page !== page ||
    data.perPage !== perPage ||
    !Number.isSafeInteger(data.total) ||
    data.total < 0 ||
    data.users.length > perPage
  ) {
    throw new Error('Invalid authors response');
  }

  const users: Author[] = data.users.map((user: ApiAuthor) => {
    if (typeof user?._id !== 'string' || typeof user.name !== 'string') {
      throw new Error('Invalid author');
    }

    return {
      _id: user._id,
      name: user.name,
      avatar: typeof user.avatar === 'string' ? user.avatar.trim() : '',
      avatarUrl:
        typeof user.avatarUrl === 'string'
          ? user.avatarUrl.trim() || undefined
          : undefined,
      articlesAmount:
        typeof user.articlesAmount === 'number'
          ? user.articlesAmount
          : undefined,
    };
  });

  const total: number = data.total;

  return { users, total, page, perPage };
}
