import Image from 'next/image';
import type { Author } from '@/types/author';
import s from './AuthorInfo.module.css';

type Props = {
  author: Author;
  label: string;
  count: number;
};

export default function AuthorInfo({ author, label, count }: Props) {
  return (
    <div className={s.wrapper}>
      <Image
        className={s.photo}
        src={author.avatarUrl ?? author.avatar}
        alt={author.name}
        width={199}
        height={199}
      />
      <div className={s.text}>
        <h1 className={s.name}>{author.name}</h1>
        <p className={s.info}>
          <span className={s.label}>{label}:</span> {count}
        </p>
      </div>
    </div>
  );
}
