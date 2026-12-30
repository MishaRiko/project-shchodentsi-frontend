import Link from 'next/link';
import s from './not-found.module.css';

export default function NotFound() {
  return (
    <div className={`container ${s.notFoundInner}`}>
      <h1 className={s.title}>404 — Сторінку не знайдено</h1>
      <p className={s.description}>Такої сторінки не існує.</p>
      <Link href="/" className={s.link}>
        На головну сторінку
      </Link>
    </div>
  );
}
