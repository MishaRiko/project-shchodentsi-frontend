'use client';

import { useState, useSyncExternalStore } from 'react';
import { QueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { getAuthors } from './getAuthors';
import PreviewList from './PreviewList';
import s from './authors.module.css';

function subscribe(update: () => void) {
  window.addEventListener('resize', update);
  return () => window.removeEventListener('resize', update);
}

function getSize() {
  if (window.matchMedia('(min-width: 1440px)').matches) return 12;
  return window.matchMedia('(min-width: 768px)').matches ? 9 : 6;
}

function serverSize(): number {
  return 0;
}

export default function Authors() {
  const [client] = useState(() => new QueryClient());
  const size = useSyncExternalStore(subscribe, getSize, serverSize);
  const query = useInfiniteQuery(
    {
      queryKey: ['authors', size],
      enabled: size > 0,
      initialPageParam: 1,
      queryFn: ({ pageParam }) => getAuthors(pageParam, size),
      getNextPageParam: ({ page, perPage, total, users }) =>
        users.length && page * perPage < total ? page + 1 : undefined,
      retry: false,
      staleTime: 60000,
      refetchOnWindowFocus: false,
    },
    client
  );

  const authors = query.data?.pages.flatMap(page => page.users) ?? [];
  const busy = query.isPending || query.isFetching;
  const more = query.hasNextPage && !query.isError;

  return (
    <>
      {authors.length > 0 && <PreviewList authors={authors} />}
      {query.isSuccess && !authors.length && <p>Поки що немає авторів.</p>}
      {busy && (
        <div role="status" className={s.loader}>
          Завантаження…
        </div>
      )}
      {query.isError && !busy && (
        <p role="alert">Не вдалося завантажити авторів.</p>
      )}
      {(more || query.isError) && (
        <button
          type="button"
          className={s.button}
          disabled={busy}
          onClick={() => {
            if (query.isError && !query.isFetchNextPageError) {
              void query.refetch();
            } else {
              void query.fetchNextPage();
            }
          }}
        >
          {query.isError ? 'Спробувати ще раз' : 'Показати ще'}
        </button>
      )}
    </>
  );
}
