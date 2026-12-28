import Icon from '@/components/Icon/Icon';
import s from './About.module.css';

export default function About() {
  return (
    <section className={s.about} aria-labelledby="about-title">
      <div className={`container ${s.aboutInner}`}>
        <h2 id="about-title">Чому варто читати “Щоденці”?</h2>
        <div>
          <p>
            У світі, де все крутиться надто швидко, важливо мати прості
            орієнтири. “Щоденці” допоможуть зосередитися на головному: звичках,
            що формують баланс, ефективність і внутрішню гармонію.
          </p>
          <ul className={s.benefits}>
            <li>
              <Icon name="steps" size={48} className={s.benefitIcon} />
              <h3>Маленькі кроки щодня</h3>
              <p>
                Ми показуємо, як прості дії — від ранкового запису в нотатнику
                до 10-хвилинної прогулянки — можуть змінювати життя.
              </p>
            </li>
            <li>
              <Icon
                name="balance"
                size={48}
                viewBox="1.85059 1.8445 20.5 19.5"
                className={s.benefitIcon}
              />
              <h3>Баланс без стресу</h3>
              <p>
                Жодних виснажливих порад. Лише корисні практики, які легко
                вплітаються у твій ритм і справді працюють.
              </p>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
