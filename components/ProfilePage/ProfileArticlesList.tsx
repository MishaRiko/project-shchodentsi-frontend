import Link from 'next/link';
import type { UserArticle } from '@/types/userArticles';
import styles from './ProfilePage.module.css';

interface Props {
  articles: UserArticle[];
}

const excerpt = (text: string) =>
  text.length > 120 ? `${text.slice(0, 120).trimEnd()}…` : text;

// Тимчасова картка статті — буде замінена на ArticlesCard (FE-07)
export default function ProfileArticlesList({ articles }: Props) {
  return (
    <ul className={styles.list}>
      {articles.map(a => (
        <li key={a._id} className={styles.card}>
          {a.img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.img} alt="" className={styles.cardImg} />
          )}
          <h2 className={styles.cardTitle}>{a.title}</h2>
          <p className={styles.cardText}>{excerpt(a.article)}</p>
          <div className={styles.cardFooter}>
            <span>{a.date}</span>
            <Link href={`/articles/${a._id}`} className={styles.cardLink}>
              Читати
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
