'use client';

import styles from './Pagination.module.css';

interface PaginationProps {
  onLoadMore: () => void;
  isLoading: boolean;
  hasMore: boolean;
}

export default function Pagination({
  onLoadMore,
  isLoading,
  hasMore,
}: PaginationProps) {
  if (!hasMore) {
    return null;
  }

  return (
    <div className={styles.pagination}>
      <button
        type="button"
        className={styles.button}
        onClick={onLoadMore}
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <span className={styles.loader}>
            Завантаження...
          </span>
        ) : (
          'Показати ще'
        )}
      </button>
    </div>
  );
}