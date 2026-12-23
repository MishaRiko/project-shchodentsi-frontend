'use server';

export type Author = {
  _id: string;
  name: string;
  avatar?: string | null;
  avatarUrl?: string | null;
  articlesAmount?: number;
};

export async function getAuthors(page: number, perPage: number) {
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    ![6, 9, 12].includes(perPage)
  ) {
    throw new Error('Invalid pagination');
  }

  const base = process.env.API_BASE_URL;

  if (!base) {
    throw new Error('Missing API_BASE_URL');
  }

  const url = new URL(base.replace(/\/+$/, '') + '/users');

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

  const users: Author[] = data.users.map((user: Author) => {
    if (typeof user?._id !== 'string' || typeof user.name !== 'string') {
      throw new Error('Invalid author');
    }

    return {
      _id: user._id,
      name: user.name,
      avatar: user.avatar,
      avatarUrl: user.avatarUrl,
      articlesAmount: user.articlesAmount,
    };
  });

  const total: number = data.total;

  return { users, total, page, perPage };
}
