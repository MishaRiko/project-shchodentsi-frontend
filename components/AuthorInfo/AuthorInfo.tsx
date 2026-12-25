import Image from 'next/image';
import type { Author } from '@/types/author';
import css from './AuthorInfo.module.css';

type Props = {
  author: Author;
  label: string;
  count: number;
};

export default function AuthorInfo({ author, label, count }: Props) {
  return (
    <div className={css.wrapper}>
      <Image
        className={css.photo}
        src={author.avatarUrl ?? author.avatar}
        alt={author.name}
        width={199}
        height={199}
      />
      <div className={css.text}>
        <h1 className={css.name}>{author.name}</h1>
        <p className={css.info}>
          <span className={css.label}>{label}:</span> {count}
        </p>
      </div>
    </div>
  );
}
