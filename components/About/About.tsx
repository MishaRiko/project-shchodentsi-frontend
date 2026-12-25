import Image from 'next/image';
import s from './About.module.css';

export default function About() {
  return (
    <section className={s.about} aria-labelledby="about-title">
      <div className={s.aboutInner}>
        <h2 id="about-title">Чому варто читати “Щоденці”?</h2>
        <div>
          <p>У світі, де все крутиться надто швидко, важливо мати прості орієнтири. “Щоденці” допоможуть зосередитися на головному: звичках, що формують баланс, ефективність і внутрішню гармонію.</p>
          <ul className={s.benefits}>
            <li>
              <Image src="/steps.svg" width={48} height={48} alt="" />
              <h3>Маленькі кроки щодня</h3>
              <p>Ми показуємо, як прості дії — від ранкового запису в нотатнику до 10-хвилинної прогулянки — можуть змінювати життя.</p>
            </li>
            <li>
              <Image src="/Vector.svg" width={48} height={48} alt="" />
              <h3>Баланс без стресу</h3>
              <p>Жодних виснажливих порад. Лише корисні практики, які легко вплітаються у твій ритм і справді працюють.</p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
