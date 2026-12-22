import Authors from "./Authors";
import s from "./authors.module.css";

export default function AuthorsPage() {
  return (
    <section className={s.section} aria-labelledby="authors-title">
      <div className={s.container}>
        <h1 id="authors-title">Щоденці</h1>
        <Authors />
      </div>
    </section>
  );
}
