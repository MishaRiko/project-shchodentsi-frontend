'use client';

import { useEffect, type MouseEvent } from 'react';
import Icon from '@/components/Icon/Icon';
import styles from './ConfirmModal.module.css';

export interface ConfirmModalProps {
  isOpen?: boolean;
  title: string;
  description?: string;
  confirmButtonText: string;
  cancelButtonText: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ConfirmModal({
  isOpen = true,
  title,
  description,
  confirmButtonText,
  cancelButtonText,
  onConfirm,
  onCancel,
  isLoading = false,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isLoading) {
      onCancel();
    }
  };

  return (
    <div
      className={styles.backdrop}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby={description ? 'confirm-modal-description' : undefined}
    >
      <div className={styles.modal}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onCancel}
          disabled={isLoading}
          aria-label="Закрити модальне вікно"
        >
          <Icon name="close" />
        </button>

        <div className={styles.content}>
          <h2 id="confirm-modal-title" className={styles.title}>
            {title}
          </h2>
          {description && (
            <p id="confirm-modal-description" className={styles.description}>
              {description}
            </p>
          )}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.button} ${styles.cancelButton}`}
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelButtonText}
          </button>

          <button
            type="button"
            className={`${styles.button} ${styles.confirmButton}`}
            onClick={() => void onConfirm()}
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {isLoading && (
              <span className={styles.spinner} aria-hidden="true" />
            )}
            <span>{confirmButtonText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
