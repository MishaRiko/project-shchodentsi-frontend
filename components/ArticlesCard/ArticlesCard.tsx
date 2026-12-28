"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import toast from "react-hot-toast";

import ErrorWhileSavingModal from "@/components/ErrorWhileSavingModal/ErrorWhileSavingModal";
import {
  AuthenticationRequiredError,
  useArticleSave,
} from "@/hooks/useArticleSave";

import styles from "./ArticlesCard.module.css";

export interface ArticleCardData {
  id: string;
  title: string;
  img: string;
  authorName: string;
  savesCount?: number;
  authorId?: string;
}

interface ArticlesCardProps {
  article: ArticleCardData;
}

export default function ArticlesCard({ article }: ArticlesCardProps) {
  const {
    isAuthorized,
    isSaved,
    isPending,
    savedCount,
    sessionError,
    toggleSave,
  } = useArticleSave(article.id, article.savesCount, article.authorId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  async function handleToggleSave() {
    if (!isAuthorized) {
      if (sessionError) {
        toast.error(sessionError);
        return;
      }
      setIsModalOpen(true);
      return;
    }

    try {
      await toggleSave();
    } catch (error) {
      if (error instanceof AuthenticationRequiredError) {
        setIsModalOpen(true);
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Не вдалося оновити збережені статті",
      );
    }
  }

  return (
    <>
      <article className={styles.card}>
        <div className={styles.imageWrap}>
          {article.img ? (
            <Image
              className={styles.image}
              src={article.img}
              alt={article.title}
              fill
              sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 33vw"
              unoptimized
            />
          ) : (
            <div className={styles.imagePlaceholder} aria-hidden="true" />
          )}
          <button
            className={`${styles.saveButton} ${isSaved ? styles.saved : ""}`}
            type="button"
            onClick={handleToggleSave}
            disabled={isPending}
            aria-label={
              isPending
                ? "Оновлення збереженої статті"
                : isSaved
                  ? "Видалити зі збережених"
                  : "Зберегти статтю"
            }
            aria-pressed={isSaved}
            aria-busy={isPending}
          >
            {isPending ? (
              <span className={styles.spinner} aria-hidden="true" />
            ) : (
              <svg
                aria-hidden="true"
                className={styles.heart}
                viewBox="0 0 24 24"
                fill={isSaved ? "currentColor" : "none"}
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
              </svg>
            )}
          </button>
        </div>

        <div className={styles.content}>
          <p className={styles.author}>{article.authorName}</p>
          <h2 className={styles.title}>{article.title}</h2>
          {savedCount !== undefined && (
            <p
              className={styles.rating}
              aria-label={`Збережень: ${savedCount.toLocaleString("uk-UA")}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.8 14.8 8.5l6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.4l6.3-.9L12 2.8Z" />
              </svg>
              <span>{savedCount.toLocaleString("uk-UA")}</span>
            </p>
          )}
          <Link
            className={styles.viewButton}
            href={`/articles/${encodeURIComponent(article.id)}`}
          >
            Переглянути статтю
          </Link>
        </div>
      </article>

      {isModalOpen && (
        <ErrorWhileSavingModal onClose={closeModal} />
      )}
    </>
  );
}
