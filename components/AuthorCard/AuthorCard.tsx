'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Author } from '@/types/author';
import s from './AuthorCard.module.css';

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
    <li className={s.card}>
      {hasAvatar ? (
        <Image
          className={s.photo}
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
          className={`${s.photo} ${s.photoFallback}`}
          aria-hidden="true"
        >
          {author.name.trim()[0]?.toUpperCase() || '?'}
        </span>
      )}

      <div className={s.content}>
        <h2 className={s.name}>{author.name}</h2>

        <Link
          className={s.profileLink}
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
