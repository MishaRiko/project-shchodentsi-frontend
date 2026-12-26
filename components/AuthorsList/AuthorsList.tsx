'use client';

import { useEffect, useState } from 'react';
import AuthorCard from '@/components/AuthorCard/AuthorCard';
import type { Author } from '@/types/author';
import css from './AuthorsList.module.css';

type Counts = { mobile: number; tablet: number; desktop: number };

type Props = {
  firstCount: Counts;
  loadMoreCount?: Counts;
};

type AuthorsResponse = { users: Author[]; total: number };

const MAX_PER_PAGE = 50;

function pickCount(counts: Counts) {
  if (window.matchMedia('(min-width: 1440px)').matches) return counts.desktop;
  if (window.matchMedia('(min-width: 768px)').matches) return counts.tablet;
  return counts.mobile;
}

async function fetchAuthors(perPage: number): Promise<AuthorsResponse> {
  const res = await fetch(`/api/users?page=1&perPage=${perPage}`);

  if (!res.ok) {
    throw new Error('Request failed');
  }

  return res.json();
}

export default function AuthorsList({ firstCount, loadMoreCount }: Props) {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [total, setTotal] = useState(0);
  const [requested, setRequested] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const { mobile, tablet, desktop } = firstCount;

  useEffect(() => {
    let isActive = true;

    async function loadFirst() {
      const perPage = pickCount({ mobile, tablet, desktop });

      try {
        const data = await fetchAuthors(perPage);

        if (!isActive) return;
        setAuthors(data.users);
        setTotal(data.total);
        setRequested(perPage);
      } catch {
        if (isActive)
          setError('Не вдалося завантажити авторів. Спробуйте ще раз.');
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    loadFirst();

    return () => {
      isActive = false;
    };
  }, [mobile, tablet, desktop]);

  async function handleLoadMore() {
    if (!loadMoreCount) return;

    const perPage = Math.min(
      requested + pickCount(loadMoreCount),
      MAX_PER_PAGE
    );

    setIsLoading(true);
    setError('');

    try {
      const data = await fetchAuthors(perPage);
      setAuthors(data.users);
      setTotal(data.total);
      setRequested(perPage);
    } catch {
      setError('Не вдалося завантажити авторів. Спробуйте ще раз.');
    } finally {
      setIsLoading(false);
    }
  }

  const hasMore =
    Boolean(loadMoreCount) &&
    authors.length < total &&
    requested < MAX_PER_PAGE;

  return (
    <div>
      <ul className={css.list}>
        {authors.map(author => (
          <AuthorCard key={author._id} author={author} />
        ))}
      </ul>

      {isLoading && <p className={css.message}>Завантаження...</p>}
      {error && <p className={css.message}>{error}</p>}

      {hasMore && !isLoading && (
        <div className={css.more}>
          <button
            type="button"
            className={css.moreButton}
            onClick={handleLoadMore}
          >
            Показати ще
          </button>
        </div>
      )}
    </div>
  );
}
