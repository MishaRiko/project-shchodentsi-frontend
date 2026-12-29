'use client';

import { useEffect, type MouseEvent } from 'react';
import Icon from '@/components/Icon/Icon';
import s from './ConfirmModal.module.css';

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
      className={s.backdrop}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby={description ? 'confirm-modal-description' : undefined}
    >
      <div className={s.modal}>
        <button
          type="button"
          className={s.closeButton}
          onClick={onCancel}
          disabled={isLoading}
          aria-label="Закрити модальне вікно"
        >
          <Icon name="close" />
        </button>

        <div className={s.content}>
          <h2 id="confirm-modal-title" className={s.title}>
            {title}
          </h2>
          {description && (
            <p id="confirm-modal-description" className={s.description}>
              {description}
            </p>
          )}
        </div>

        <div className={s.actions}>
          <button
            type="button"
            className={`${s.button} ${s.cancelButton}`}
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelButtonText}
          </button>

          <button
            type="button"
            className={`${s.button} ${s.confirmButton}`}
            onClick={() => void onConfirm()}
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {isLoading && <span className={s.spinner} aria-hidden="true" />}
            <span>{confirmButtonText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
