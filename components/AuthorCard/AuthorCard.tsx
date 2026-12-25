import Image from 'next/image';
import Link from 'next/link';
import type { Author } from '@/types/author';
import css from './AuthorCard.module.css';

type Props = {
  author: Author;
};

export default function AuthorCard({ author }: Props) {
  return (
    <li className={css.card}>
      <Image
        className={css.photo}
        src={author.avatarUrl ?? author.avatar}
        alt={author.name}
        width={178}
        height={178}
      />
      <div className={css.content}>
        <h3 className={css.name}>{author.name}</h3>
        <Link className={css.profileLink} href={`/authors/${author._id}`}>
          Переглянути профіль
        </Link>
      </div>
    </li>
  );
}
