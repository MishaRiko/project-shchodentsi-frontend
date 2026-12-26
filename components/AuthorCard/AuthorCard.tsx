'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Author } from '@/types/author';
import css from './AuthorCard.module.css';

type Props = {
  author: Author;
  eager?: boolean;
};

export default function AuthorCard({ author, eager = false }: Props) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const url = author.avatarUrl || author.avatar;

  const hasAvatar =
    url && /^(https?:\/\/|\/(?!\/))/i.test(url) && failedUrl !== url;

  return (
    <li className={css.card}>
      {hasAvatar ? (
        <Image
          className={css.photo}
          src={url}
          alt={author.name}
          width={178}
          height={178}
          loading={eager ? 'eager' : 'lazy'}
          unoptimized
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <span
          className={`${css.photo} ${css.photoFallback}`}
          aria-hidden="true"
        >
          {author.name.trim()[0]?.toUpperCase() || '?'}
        </span>
      )}

      <div className={css.content}>
        <h2 className={css.name}>{author.name}</h2>

        <Link
          className={css.profileLink}
          href={`/authors/${encodeURIComponent(author._id)}`}
          prefetch={false}
          aria-label={`Переглянути профіль — ${author.name}`}
        >
          Переглянути профіль
        </Link>
      </div>
    </li>
  );
}
