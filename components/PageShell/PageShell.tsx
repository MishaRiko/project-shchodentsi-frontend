'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import Icon from '@/components/Icon/Icon';
import styles from './PageShell.module.css';

export default function PageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === '/auth/login' || pathname === '/auth/register') {
    return (
      <div className={styles.authShell}>
        <header className={styles.authHeader}>
          <div className={styles.container}>
            <Link
              href="/"
              className={styles.logo}
              aria-label="Щоденці — на головну"
            >
              <Icon name="bookmark" size={24} />
              <span>Щоденці</span>
            </Link>
          </div>
        </header>

        <main className={styles.authMain}>{children}</main>

        <footer className={styles.authFooter}>© 2027 Щоденці</footer>
      </div>
    );
  }

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
