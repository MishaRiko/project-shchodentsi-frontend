'use client';

import { useEffect, useState } from 'react';
import AuthorCard from '@/components/AuthorCard/AuthorCard';
// import Pagination from '@/components/Pagination/Pagination';
import type { Author } from '@/types/author';
import css from './AuthorsList.module.css';

type Counts = { mobile: number; tablet: number; desktop: number };

type Props = {
  firstCount: Counts;
  withPagination?: boolean;
};

type AuthorsResponse = { users: Author[]; total: number };

const ERROR_TEXT = 'Не вдалося завантажити авторів. Спробуйте ще раз.';

function pickCount(counts: Counts) {
  if (window.matchMedia('(min-width: 1440px)').matches) return counts.desktop;
  if (window.matchMedia('(min-width: 768px)').matches) return counts.tablet;
  return counts.mobile;
}

async function fetchAuthors(
  page: number,
  perPage: number
): Promise<AuthorsResponse> {
  const res = await fetch(`/api/users?page=${page}&perPage=${perPage}`);

  if (!res.ok) {
    throw new Error('Request failed');
  }

  return res.json();
}

export default function AuthorsList({
  firstCount,
  withPagination = false,
}: Props) {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const { mobile, tablet, desktop } = firstCount;

  useEffect(() => {
    let isActive = true;
    const size = pickCount({ mobile, tablet, desktop });

    fetchAuthors(1, size)
      .then(data => {
        if (!isActive) return;
        setAuthors(data.users);
        setTotal(data.total);
        setPage(1);
        setPerPage(size);
      })
      .catch(() => {
        if (isActive) setError(ERROR_TEXT);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [mobile, tablet, desktop, attempt]);

  function handleRetry() {
    setError('');
    setIsLoading(true);
    setAttempt(n => n + 1);
  }

  async function handleLoadMore() {
    const nextPage = page + 1;

    setIsLoading(true);
    setError('');

    try {
      const data = await fetchAuthors(nextPage, perPage);
      setAuthors(prev => [...prev, ...data.users]);
      setTotal(data.total);
      setPage(nextPage);
    } catch {
      setError(ERROR_TEXT);
    } finally {
      setIsLoading(false);
    }
  }

  const isEmpty = authors.length === 0;

  return (
    <div>
      <ul className={css.list}>
        {authors.map((author, index) => (
          <AuthorCard key={author._id} author={author} eager={index === 0} />
        ))}
      </ul>

      {isLoading && isEmpty && <p className={css.message}>Завантаження...</p>}
      {error && <p className={css.message}>{error}</p>}

      {error && isEmpty && (
        <div className={css.retry}>
          <button
            type="button"
            className={css.retryButton}
            onClick={handleRetry}
          >
            Спробувати ще раз
          </button>
        </div>
      )}

      {/* {withPagination && (
        <Pagination
          onLoadMore={handleLoadMore}
          isLoading={isLoading}
          hasMore={authors.length < total}
        />
      )} */}
    </div>
  );
}
