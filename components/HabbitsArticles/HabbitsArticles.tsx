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
  recommended?: boolean;
  excludeArticleId?: string;
  perPage?: number;
  showPagination?: boolean;
  authorId?: string;
}

interface FetchParams {
  page: number;
  perPage: number;
  signal?: AbortSignal;
}

interface FetchArticlesParams extends FetchParams {
  category?: string;
  popular?: boolean;
}

interface FetchAuthorArticlesParams extends FetchParams {
  authorId: string;
}

interface FetchRecommendedArticlesParams extends FetchParams {
  category: string;
}

async function fetchArticles({
  page,
  perPage,
  category,
  popular,
  signal,
}: FetchArticlesParams): Promise<ArticlesResponse> {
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

  const response = await fetch(
    `/api/articles?${params.toString()}`,
    { signal },
  );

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

async function fetchAuthorArticles({
  authorId,
  page,
  perPage,
  signal,
}: FetchAuthorArticlesParams): Promise<ArticlesResponse> {
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
  });

  const response = await fetch(
    `/api/users/${encodeURIComponent(authorId)}?${params.toString()}`,
    { signal },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message || 'Не вдалося завантажити статті автора',
    );
  }

  if (
    !Array.isArray(result?.articles) ||
    typeof result.page !== 'number' ||
    typeof result.perPage !== 'number' ||
    typeof result.total !== 'number'
  ) {
    throw new Error('Некоректна відповідь сервера');
  }

  const totalPages = Math.ceil(
    result.total / result.perPage,
  );

  return {
    data: result.articles,
    page: result.page,
    perPage: result.perPage,
    totalItems: result.total,
    totalPages,
    hasNextPage: result.page < totalPages,
    hasPreviousPage: result.page > 1,
  };
}

async function fetchRecommendedArticles({
  category,
  page,
  perPage,
  signal,
}: FetchRecommendedArticlesParams): Promise<ArticlesResponse> {
  const params = new URLSearchParams({
    category,
    page: String(page),
    perPage: String(perPage),
  });

  const response = await fetch(
    `/api/articles/recommended?${params.toString()}`,
    { signal },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message || 'Не вдалося завантажити рекомендації',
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
  recommended = false,
  excludeArticleId,
  perPage = 9,
  showPagination = true,
  authorId,
}: HabbitsArticlesProps) {
  const requestPerPage =
    recommended && excludeArticleId
      ? perPage + 1
      : perPage;

  const {
    data,
    error,
    isError,
    isPending,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [
      'articles',
      category,
      popular,
      recommended,
      excludeArticleId,
      requestPerPage,
      authorId,
    ],

    initialPageParam: 1,

    enabled: !recommended || Boolean(category),

    queryFn: ({ pageParam, signal }) => {
      if (authorId) {
        return fetchAuthorArticles({
          authorId,
          page: pageParam,
          perPage,
          signal,
        });
      }

      if (recommended && category) {
        return fetchRecommendedArticles({
          category,
          page: pageParam,
          perPage: requestPerPage,
          signal,
        });
      }

      return fetchArticles({
        page: pageParam,
        perPage,
        category,
        popular,
        signal,
      });
    },

    getNextPageParam: lastPage =>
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
      data?.pages.flatMap(page => page.data) ?? [];

    const filteredArticles =
      recommended && excludeArticleId
        ? allArticles.filter(
            article => article._id !== excludeArticleId,
          )
        : allArticles;

    const uniqueArticles = Array.from(
      new Map(
        filteredArticles.map(article => [
          article._id,
          article,
        ]),
      ).values(),
    );

    return recommended
      ? uniqueArticles.slice(0, perPage)
      : uniqueArticles;
  }, [data, recommended, excludeArticleId, perPage]);

  // Автоматично завантажуємо додаткові рекомендації,
  // якщо після виключення поточної статті їх недостатньо.
  useEffect(() => {
    if (
      !recommended ||
      !category ||
      !data ||
      isError ||
      isFetchingNextPage ||
      !hasNextPage ||
      articles.length >= perPage
    ) {
      return;
    }

    void fetchNextPage();
  }, [
    recommended,
    category,
    data,
    isError,
    isFetchingNextPage,
    hasNextPage,
    articles.length,
    perPage,
    fetchNextPage,
  ]);

  if (recommended && !category) {
    return null;
  }

  if (isPending) {
    return <p>Завантаження статей...</p>;
  }

  if (isError && articles.length === 0) {
    return (
      <p role="alert">
        Не вдалося завантажити статті. Спробуйте пізніше.
      </p>
    );
  }

  return (
    <div className={styles.wrapper}>
      {articles.length === 0 ? (
        <p>Статей поки немає</p>
      ) : (
        <ul className={styles.list}>
          {articles.map(article => (
            <li key={article._id} className={styles.item}>
              {/* Тимчасово до інтеграції FE-07 */}
              <h3>{article.title}</h3>
            </li>
          ))}
        </ul>
      )}

      {showPagination &&
        !recommended &&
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