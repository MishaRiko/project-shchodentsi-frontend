
'use client';

import { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import toast from 'react-hot-toast';

import ArticleDetails from '@/components/ArticleDetails/ArticleDetails';
import Loader from '@/components/Loader/Loader';
import {
  ArticleNotFoundError,
  fetchArticleById,
} from '@/lib/articles';
import {
  useArticleSave,
  AuthenticationRequiredError,
} from '@/hooks/useArticleSave';

import Popular from '@/components/Popular/Popular';
import ErrorWhileSavingModal from '@/components/ErrorWhileSavingModal/ErrorWhileSavingModal';

import type { ArticleDetailsData } from '@/types/article';

import styles from './page.module.css';

function ArticleContent({ articleId }: { articleId: string }) {
  const [article, setArticle] = useState<ArticleDetailsData | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { isSaved, isPending, toggleSave } =
    useArticleSave(articleId);

  useEffect(() => {
    let ignore = false;

    fetchArticleById(articleId)
      .then(data => {
        if (!ignore) setArticle(data);
      })
      .catch(err => {
        if (ignore) return;

        if (err instanceof ArticleNotFoundError) {
          setIsNotFound(true);
        } else {
          setLoadError(err);
        }
      });

    return () => {
      ignore = true;
    };
  }, [articleId]);

  if (isNotFound) notFound();
  if (loadError) throw loadError;

  async function handleToggleSave() {
    try {
      await toggleSave();
    } catch (err) {
      if (err instanceof AuthenticationRequiredError) {
        setIsModalOpen(true);
        return;
      }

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
        <h2 className={styles.popularTitle}>
          Популярні історії
        </h2>

        {/* TODO FE-11: тут підключити рекомендовані статті */}
        <Popular />
      </section>

      {isModalOpen && (
        <ErrorWhileSavingModal
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}

export default function ArticlePage() {
  const { articleId } = useParams<{ articleId: string }>();

  return (
    <ArticleContent
      key={articleId}
      articleId={articleId}
    />
  );
}
