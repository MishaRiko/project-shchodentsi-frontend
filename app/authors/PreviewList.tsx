'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Author } from './getAuthors';
import s from './authors.module.css';

type AvatarProps = {
  author: Author;
  eager: boolean;
};

function Avatar({ author, eager }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  const url = author.avatarUrl || author.avatar;

  return url && /^https?:\/\//i.test(url) && !failed ? (
    <Image
      className={s.avatar}
      alt={author.name}
      src={url}
      width={178}
      height={178}
      loading={eager ? 'eager' : 'lazy'}
      unoptimized
      onError={() => setFailed(true)}
    />
  ) : (
    <span className={s.avatar} aria-hidden="true">
      {author.name.trim()[0]}
    </span>
  );
}

export default function PreviewList({ authors }: { authors: Author[] }) {
  return (
    <ul className={s.list}>
      {authors.map((author, index) => (
        <li key={author._id}>
          <Avatar author={author} eager={index === 0} />

          <h2>{author.name}</h2>

          <Link
            href={`/authors/${encodeURIComponent(author._id)}`}
            prefetch={false}
            aria-label={`Переглянути профіль — ${author.name}`}
          >
            Переглянути профіль
          </Link>
        </li>
      ))}
    </ul>
  );
}
