
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { invalidateArticleSaveState } from "@/hooks/useArticleSave";

import styles from "./ErrorWhileSavingModal.module.css";

interface ErrorWhileSavingModalProps {
  onClose: () => void;
}

export default function ErrorWhileSavingModal({
  onClose,
}: ErrorWhileSavingModalProps) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) {
        return;
      }

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      const first = focusable.item(0);
      const last = focusable.item(focusable.length - 1);

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [onClose]);

  useEffect(() => {
    if (pathname === "/auth/login" || pathname === "/auth/register") {
      onClose();
    }
  }, [onClose, pathname]);

  function closeForAuthentication() {
    invalidateArticleSaveState();
    onClose();
  }

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-error-title"
        aria-describedby="save-error-description"
        tabIndex={-1}
      >
        <button
          className={styles.closeButton}
          type="button"
          onClick={onClose}
          aria-label="Закрити"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <div className={styles.icon} aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z" />
            <path d="M12 8v4.5m0 3h.01" />
          </svg>
        </div>

        <h2 className={styles.title} id="save-error-title">
          Увійдіть, щоб зберегти статтю
        </h2>
        <p className={styles.description} id="save-error-description">
          Увійдіть у свій акаунт або зареєструйтесь, щоб зберігати статті.
        </p>

        <div className={styles.actions}>
          <Link
            className={styles.primaryButton}
            href="/auth/login"
            onClick={closeForAuthentication}
          >
            Увійти
          </Link>
          <Link
            className={styles.secondaryButton}
            href="/auth/register"
            onClick={closeForAuthentication}
          >
            Зареєструватись
          </Link>
        </div>

      </div>
    </div>
  );
}
