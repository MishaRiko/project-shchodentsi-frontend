import type { ArticleDetailsData } from '@/types/article';
import styles from './ArticleDetails.module.css';

interface Props {
  article: ArticleDetailsData;
  isSaved: boolean;
  isSaving: boolean;
  onToggleSave: () => void;
}

function formatDate(value: string) {
  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return value;

  return d.toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function ArticleDetails({
  article,
  isSaved,
  isSaving,
  onToggleSave,
}: Props) {
  const { title, authorName, date, img, content } = article;

  return (
    <article className={styles.article}>
      <header className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className={styles.title}>{title}</h1>

          <div className={styles.meta}>
            <div className={styles.metaColumn}>
              <strong className={styles.metaLabel}>
                Автор статті
              </strong>
              <span className={styles.metaValue}>
                {authorName}
              </span>
            </div>

            <div className={styles.metaColumn}>
              <strong className={styles.metaLabel}>
                Опубліковано
              </strong>
              <time className={styles.metaValue} dateTime={date}>
                {formatDate(date)}
              </time>
            </div>
          </div>
        </div>

        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.image} src={img} alt={title} />
        )}
      </header>

      <div className={styles.body}>
        <div className={styles.text}>
          {content.split(/\n+/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <aside className={styles.save}>
          <h2 className={styles.saveTitle}>
            Збережіть собі статтю
          </h2>

          <p className={styles.saveText}>
            Вона буде доступна у вашому профілі у розділі збережене
          </p>

          <button
            type="button"
            className={`${styles.saveButton} ${isSaved ? styles.saved : ''}`}
            onClick={onToggleSave}
            disabled={isSaving}
            aria-pressed={isSaved}
            aria-busy={isSaving}
          >
            {isSaving && (
              <span className={styles.spinner} aria-hidden="true" />
            )}

            {isSaved ? 'Збережено' : 'Зберегти'}
          </button>
        </aside>
      </div>
    </article>
  );
}