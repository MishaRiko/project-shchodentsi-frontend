import styles from './Loader.module.css';

export default function Loader() {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <span className={styles.spinner} />
      <span className={styles.visuallyHidden}>Завантаження…</span>
    </div>
  );
}
