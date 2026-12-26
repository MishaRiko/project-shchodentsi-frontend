import Link from 'next/link';
import AuthorsList from '@/components/AuthorsList/AuthorsList';
import css from './OurAuthors.module.css';

export default function OurAuthors() {
  return (
    <section className={css.section}>
      <h2 className={css.title}>Наші Щоденці</h2>

      <AuthorsList firstCount={{ mobile: 3, tablet: 3, desktop: 4 }} />

      <Link className={css.button} href="/authors">
        Переглянути всіх
      </Link>
    </section>
  );
}
