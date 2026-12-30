'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import s from './Join.module.css';

export default function Join() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isLoading = useAuthStore(state => state.isLoading);

  const href = isAuthenticated ? '/profile' : '/auth/register';

  return (
    <section id="join" className={s.join}>
      <div className={'container'}>
        <div className={s.content}>
          <h3 className={s.title}>Ставай частиною спільноти корисних звичок</h3>
          <p className={s.text}>
            Приєднуйся до “Щоденців” — людей, які щодня роблять маленькі кроки
            до здоров’я, продуктивності та балансу. Ділися своїм досвідом і
            надихай інших на зміни.
          </p>
          {isLoading ? (
            <span className={s.link} aria-disabled="true">
              Розпочати сьогодні
            </span>
          ) : (
            <Link href={href} className={s.link}>
              Розпочати сьогодні
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
