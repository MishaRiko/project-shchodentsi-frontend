
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import HabbitsArticles from '../HabbitsArticles/HabbitsArticles';

import styles from './Popular.module.css';

export default function Popular() {
  const [perPage, setPerPage] = useState(4);

  useEffect(() => {
    const updatePerPage = () => {
      const isDesktop = window.innerWidth >= 1440;

      setPerPage(isDesktop ? 3 : 4);
    };

    updatePerPage();

    window.addEventListener('resize', updatePerPage);

    return () => {
      window.removeEventListener('resize', updatePerPage);
    };
  }, []);

  return (
    <section className={styles.popular}>
      <div className={styles.container}>
        <h2 className={styles.title}>
          Популярні статті
        </h2>

        <HabbitsArticles
          popular
          perPage={perPage}
          showPagination={false}
        />

        <Link href="/articles" className={styles.link}>
          Переглянути всі
        </Link>
      </div>
    </section>
  );
}
