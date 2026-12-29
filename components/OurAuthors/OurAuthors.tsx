import Link from 'next/link';
import AuthorsList from '@/components/AuthorsList/AuthorsList';
import s from './OurAuthors.module.css';

export default function OurAuthors() {
  return (
    <section className={s.section}>
      <div className={`container ${s.container}`}>
        <h2 className={s.title}>Наші Щоденці</h2>

        <AuthorsList firstCount={{ mobile: 3, tablet: 3, desktop: 4 }} />

        <Link className={s.allLink} href="/authors">
          Переглянути всіх
        </Link>
      </div>
    </section>
  );
}
