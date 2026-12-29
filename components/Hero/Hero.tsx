import Image from 'next/image';
import s from './Hero.module.css';

export default function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={`container ${s.heroInner}`}>
        <div>
          <h1 id="hero-title">Маленькі кроки — великі зміни</h1>
          <p>
            “Щоденці” — це блог про корисні звички, баланс і продуктивність. Ми
            ділимося простими ідеями та практиками, які допоможуть тобі бути
            ефективнішим щодня без зайвого стресу
          </p>
          <a className={s.joinLink} href="#join">
            Доєднатися
          </a>
        </div>
        <Image
          src="/images/home/hero.webp"
          width={640}
          height={640}
          loading="eager"
          sizes="(max-width: 767px) 100vw, (max-width: 1439px) 50vw, 640px"
          alt="Рука з олівцем відмічає виконані справи в нотатнику біля чашки чаю"
        />{' '}
      </div>
    </section>
  );
}
