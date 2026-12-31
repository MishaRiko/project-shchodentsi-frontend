'use client';

import { useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import AuthorInfo from '@/components/AuthorInfo/AuthorInfo';
import MessageNoStories, {
  NO_STORIES,
} from '@/components/MessageNoStories/MessageNoStories';
import Pagination from '@/components/Pagination/Pagination';
import { UnauthorizedError, fetchUserArticles } from '@/lib/userArticles';
import { useAuthStore } from '@/store/authStore';
import type { User } from '@/types/user';
import type { ProfileTab } from '@/types/userArticles';
import ProfileArticlesList from './ProfileArticlesList';
import styles from './ProfilePage.module.css';

const DEFAULT_AVATAR =
  'https://ac.goit.global/fullstack/react/default-avatar.jpg';

const TABS: { id: ProfileTab; label: string }[] = [
  { id: 'saved', label: 'Збережені статті' },
  { id: 'own', label: 'Мої статті' },
];

function ProfileContent({ user }: { user: User }) {
  const clearAuth = useAuthStore(state => state.clearAuth);
  const [tab, setTab] = useState<ProfileTab>('saved');

  // Окремий запит для кожної вкладки
  const {
    data,
    error,
    isPending,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['profile-articles', user._id, tab],
    queryFn: ({ pageParam }) => fetchUserArticles(tab, pageParam),
    initialPageParam: 1,
    // Список збережених міг змінитися на інших сторінках
    refetchOnMount: 'always',
    getNextPageParam: last => (last.hasNextPage ? last.page + 1 : undefined),
    retry: (count, err) => !(err instanceof UnauthorizedError) && count < 1,
  });

  const unauthorized = error instanceof UnauthorizedError;

  // Сесія завершилась: AuthProvider перенаправить на сторінку входу
  useEffect(() => {
    if (unauthorized) clearAuth();
  }, [unauthorized, clearAuth]);

  const articles = data?.pages.flatMap(page => page.data) ?? [];

  return (
    <section className={styles.page}>
      <div className="container">
        <AuthorInfo
          author={{
            _id: user._id,
            name: user.name,
            avatar: user.avatar ?? DEFAULT_AVATAR,
            avatarUrl: user.avatarUrl,
          }}
          label="Статей"
          count={user.articlesAmount}
        />

        <div className={styles.tabs} role="tablist" aria-label="Статті профілю">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`${styles.tab} ${tab === id ? styles.tabActive : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TODO: замінити на спільний Loader (FE-10) */}
        {isPending && (
          <div className={styles.loader} role="status" aria-live="polite">
            <span className={styles.spinner} />
            <span className={styles.visuallyHidden}>Завантаження…</span>
          </div>
        )}

        {data && articles.length === 0 && (
          <MessageNoStories {...NO_STORIES[tab]} />
        )}

        {articles.length > 0 && (
          <>
            {/* TODO: замінити на ArticlesCard (FE-07) */}
            <ProfileArticlesList articles={articles} />
            <Pagination
              hasMore={hasNextPage}
              isLoading={isFetchingNextPage}
              onLoadMore={() => void fetchNextPage()}
            />
          </>
        )}

        {error && !unauthorized && (
          <div className={styles.error} role="alert">
            <p>{error.message}</p>
            <button
              type="button"
              className={styles.retry}
              disabled={isFetching}
              onClick={() =>
                void (articles.length > 0 ? fetchNextPage() : refetch())
              }
            >
              Спробувати ще раз
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const user = useAuthStore(state => state.user);

  // Гостей відсікають proxy.ts та AuthProvider
  if (!user) return null;

  return <ProfileContent user={user} />;
}
