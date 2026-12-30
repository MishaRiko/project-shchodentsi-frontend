import Link from 'next/link';
import styles from './MessageNoStories.module.css';

interface Props {
  text: string;
  buttonText: string;
  href: string;
}

// TODO: звірити тексти з ТЗ / Figma
export const NO_STORIES = {
  author: {
    text: 'Цей автор ще не опублікував жодної статті',
    buttonText: 'Назад до статей',
    href: '/articles',
  },
  saved: {
    text: 'У вас ще немає збережених статей',
    buttonText: 'До статей',
    href: '/articles',
  },
  own: {
    text: 'Ви ще не опублікували жодної статті',
    buttonText: 'Опублікувати статтю',
    href: '/new-article',
  },
} satisfies Record<string, Props>;

export default function MessageNoStories({ text, buttonText, href }: Props) {
  return (
    <div className={styles.wrapper}>
      <p className={styles.text}>{text}</p>
      <Link href={href} className={styles.button}>
        {buttonText}
      </Link>
    </div>
  );
}
