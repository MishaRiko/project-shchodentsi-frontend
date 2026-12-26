import Link from 'next/link';
import styles from './StatusPage.module.css';

interface Props {
  code?: string;
  title: string;
  description: string;
  onRetry?: () => void;
}

export default function StatusPage({
  code,
  title,
  description,
  onRetry,
}: Props) {
  return (
    <section className={styles.page}>
      {code && <p className={styles.code}>{code}</p>}
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      <div className={styles.actions}>
        <Link href="/" className={styles.primary}>
          На головну
        </Link>
        {onRetry && (
          <button type="button" className={styles.secondary} onClick={onRetry}>
            Спробувати ще раз
          </button>
        )}
      </div>
    </section>
  );
}
