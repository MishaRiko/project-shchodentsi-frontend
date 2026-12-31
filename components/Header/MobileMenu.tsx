'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import Icon from '@/components/Icon/Icon';
import type { User } from '@/types/user';
import styles from './MobileMenu.module.css';

const NAV_LINKS = [
  { href: '/', label: 'Головна' },
  { href: '/articles', label: 'Статті' },
  { href: '/authors', label: 'Щоденці' },
] as const;

interface MobileMenuProps {
  isAuthenticated: boolean;
  user: User | null;
  onLogoutClick: () => void;
}

export default function MobileMenu({
  isAuthenticated,
  user,
  onLogoutClick,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  //   const pathname = usePathname();

  //   useEffect(() => {
  //     setIsOpen(false);
  //   }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleLogout = () => {
    setIsOpen(false);
    onLogoutClick();
  };

  return (
    <>
      <button
        type="button"
        className={styles.burger}
        onClick={() => setIsOpen(true)}
        aria-label="Відкрити меню"
        aria-expanded={isOpen}
      >
        <Icon name="menu" />
      </button>

      {isOpen && (
        <div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label="Мобільне меню"
        >
          <div className={styles.overlayHeader}>
            <Link
              href="/"
              className={styles.logo}
              aria-label="Щоденці — на головну"
              onClick={() => setIsOpen(false)}
            >
              <Icon
                name="bookmark"
                width={15}
                height={18}
                viewBox="4.85059 2.71948 15 18"
              />
              <span className={styles.logoText}>Щоденці</span>
            </Link>

            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsOpen(false)}
              aria-label="Закрити меню"
            >
              <Icon name="close" />
            </button>
          </div>

          <nav className={styles.nav} aria-label="Мобільна навігація">
            <ul className={styles.navList}>
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={styles.navLink}
                    onClick={() => setIsOpen(false)}
                  >
                    {label}
                  </Link>
                </li>
              ))}

              {isAuthenticated && (
                <li>
                  <Link
                    href="/profile"
                    className={styles.navLink}
                    onClick={() => setIsOpen(false)}
                  >
                    Мій Профіль
                  </Link>
                </li>
              )}
            </ul>

            {isAuthenticated ? (
              <div className={styles.authSection}>
                <Link
                  href="/new-article"
                  className={styles.primaryButton}
                  onClick={() => setIsOpen(false)}
                >
                  Опублікувати статтю
                </Link>
              </div>
            ) : (
              <div className={styles.authSection}>
                <Link
                  href="/auth/login"
                  className={styles.outlineButton}
                  onClick={() => setIsOpen(false)}
                >
                  Вхід
                </Link>
                <Link
                  href="/auth/register"
                  className={styles.primaryButton}
                  onClick={() => setIsOpen(false)}
                >
                  Реєстрація
                </Link>
              </div>
            )}
          </nav>

          {isAuthenticated && user && (
            <div className={styles.userFooter}>
              <div className={styles.userBar}>
                {user.avatar || user.avatarUrl ? (
                  <img
                    src={user.avatar ?? user.avatarUrl ?? ''}
                    alt={user.name}
                    className={styles.avatar}
                    width={32}
                    height={32}
                  />
                ) : (
                  <span className={styles.avatarFallback} aria-hidden="true">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className={styles.userName}>{user.name}</span>
              </div>

              <span className={styles.divider} aria-hidden="true" />

              <button
                type="button"
                className={styles.logoutButton}
                onClick={handleLogout}
                aria-label="Вийти з акаунта"
              >
                <Icon name="logout" />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
