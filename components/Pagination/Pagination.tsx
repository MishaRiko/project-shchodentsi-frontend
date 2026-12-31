'use client';

import s from './Pagination.module.css';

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
    <div className={s.pagination}>
      <button
        type="button"
        className={s.button}
        onClick={onLoadMore}
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <span className={s.loader}>Завантаження...</span>
        ) : (
          'Показати ще'
        )}
      </button>
    </div>
  );
}
