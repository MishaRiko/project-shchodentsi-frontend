'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { notFound, useParams } from 'next/navigation';
import toast from 'react-hot-toast';

import ArticleDetails from '@/components/ArticleDetails/ArticleDetails';
import Loader from '@/components/Loader/Loader';
import { ArticleNotFoundError, fetchArticleById } from '@/lib/articles';
import { useArticleSave } from '@/hooks/useArticleSave'; // TODO: хук із FE-07
import type { ArticleDetailsData } from '@/types/article';

// TODO: підставити реальні імпорти з FE-09 та FE-07 (шляхи/пропси — припущення)
import Popular from '@/components/Popular/Popular';
import ErrorWhileSavingModal from '@/components/ErrorWhileSavingModal/ErrorWhileSavingModal';

import styles from './page.module.css';

// Desktop — 3, tablet — 2, mobile — 3
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1439px)';

function subscribe(callback: () => void) {
  const media = window.matchMedia(TABLET_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function usePopularCount() {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(TABLET_QUERY).matches ? 2 : 3),
    () => 3
  );
}

function ArticleContent({ articleId }: { articleId: string }) {
  const [article, setArticle] = useState<ArticleDetailsData | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const popularCount = usePopularCount();
  const { isAuthorized, isSaved, isPending, toggleSave } =
    useArticleSave(articleId);

  useEffect(() => {
    let ignore = false;

    fetchArticleById(articleId)
      .then(data => {
        if (!ignore) setArticle(data);
      })
      .catch(err => {
        if (ignore) return;
        if (err instanceof ArticleNotFoundError) setIsNotFound(true);
        else setLoadError(err);
      });

    return () => {
      ignore = true;
    };
  }, [articleId]);

  // Кидаємо під час рендеру, щоб спрацювали not-found.tsx та error.tsx
  if (isNotFound) notFound();
  if (loadError) throw loadError;

  async function handleToggleSave() {
    if (!isAuthorized) {
      setIsModalOpen(true);
      return;
    }
    try {
      await toggleSave();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Не вдалося оновити збережені статті'
      );
    }
  }

  if (!article) return <Loader />;

  return (
    <>
      <ArticleDetails
        article={article}
        isSaved={isSaved}
        isSaving={isPending}
        onToggleSave={handleToggleSave}
      />

      <section className={styles.popular}>
        <h2 className={styles.popularTitle}>Популярні історії</h2>
        {/* TODO FE-11: тут підключити рекомендовані статті */}
        <Popular limit={popularCount} />
      </section>

      {isModalOpen && (
        <ErrorWhileSavingModal onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
}

export default function ArticlePage() {
  const { articleId } = useParams<{ articleId: string }>();

  // key: при зміні статті компонент створюється заново зі свіжим станом
  return <ArticleContent key={articleId} articleId={articleId} />;
}
