'use client';

import { useEffect, useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import Pagination from '../Pagination/Pagination';
import styles from './HabbitsArticles.module.css';

interface Article {
  _id: string;
  title: string;
}

interface ArticlesResponse {
  data: Article[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface HabbitsArticlesProps {
  category?: string;
  popular?: boolean;
  perPage?: number;
  showPagination?: boolean;
}

async function fetchArticles({
  page,
  perPage,
  category,
  popular,
  signal,
}: {
  page: number;
  perPage: number;
  category?: string;
  popular?: boolean;
  signal?: AbortSignal;
}): Promise<ArticlesResponse> {
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
  });

  if (category) {
    params.set('category', category);
  }

  if (popular) {
    params.set('type', 'popular');
  }

  const response = await fetch(`/api/articles?${params.toString()}`, {
    signal,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message || 'Не вдалося завантажити статті',
    );
  }

  if (
    !Array.isArray(result?.data) ||
    typeof result.page !== 'number' ||
    typeof result.totalPages !== 'number' ||
    typeof result.hasNextPage !== 'boolean'
  ) {
    throw new Error('Некоректна відповідь сервера');
  }

  return result as ArticlesResponse;
}

export default function HabbitsArticles({
  category,
  popular = false,
  perPage = 9,
  showPagination = true,
}: HabbitsArticlesProps) {
  const {
    data,
    error,
    isError,
    isPending,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ['articles', category, popular, perPage],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetchArticles({
        page: pageParam,
        perPage,
        category,
        popular,
        signal,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage
        ? lastPage.page + 1
        : undefined,
    retry: 1,
  });

  useEffect(() => {
    if (isError) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Помилка завантаження статей',
      );
    }
  }, [isError, error]);

  const articles = useMemo(() => {
    const allArticles =
      data?.pages.flatMap((page) => page.data) ?? [];

    return Array.from(
      new Map(
        allArticles.map((article) => [article._id, article]),
      ).values(),
    );
  }, [data]);

  if (isPending) {
    return <p>Завантаження статей...</p>;
  }

  if (isError && articles.length === 0) {
    return (
      <p role="alert">
        Не вдалося завантажити статті.
        Спробуйте пізніше.
      </p>
    );
  }

  return (
    <div className={styles.wrapper}>
      {articles.length === 0 ? (
        <p>Статей поки немає</p>
      ) : (
        <ul className={styles.list}>
          {articles.map((article) => (
            <li key={article._id} className={styles.item}>
              {/* Тимчасово до інтеграції FE-07 */}
              <h3>{article.title}</h3>
            </li>
          ))}
        </ul>
      )}

      {showPagination &&
        !isError &&
        articles.length > 0 && (
          <Pagination
            onLoadMore={() => {
              void fetchNextPage();
            }}
            isLoading={isFetchingNextPage}
            hasMore={Boolean(hasNextPage)}
          />
        )}
    </div>
  );
}