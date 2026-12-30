'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Icon from '@/components/Icon/Icon';
import ConfirmModal from '@/components/ConfirmModal/ConfirmModal';
import MobileMenu from './MobileMenu';
import styles from './Header.module.css';

export default function Header() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const logout = useAuthStore(state => state.logout);

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogoutConfirm = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      setIsLogoutModalOpen(false);
      router.push('/');
    } catch {
      // помилка вже в сторі
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link
          href="/"
          className={styles.logo}
          aria-label="Щоденці — на головну"
        >
          <Icon
            name="bookmark"
            width={15}
            height={18}
            viewBox="4.85059 2.71948 15 18"
          />
          <span className={styles.logoText}>Щоденці</span>
        </Link>

        <div className={styles.actions}>
          {isAuthenticated && (
            <Link href="/new-article" className={styles.publishButton}>
              Опублікувати статтю
            </Link>
          )}

          <MobileMenu
            isAuthenticated={isAuthenticated}
            user={user}
            onLogoutClick={() => setIsLogoutModalOpen(true)}
          />
        </div>
      </div>

      {isLogoutModalOpen && (
        <ConfirmModal
          title="Ви точно хочете вийти?"
          description="Ми будемо сумувати за вами!"
          confirmButtonText="Вийти"
          cancelButtonText="Відмінити"
          onConfirm={handleLogoutConfirm}
          onCancel={() => setIsLogoutModalOpen(false)}
          isLoading={isLoggingOut}
        />
      )}
    </header>
  );
}
