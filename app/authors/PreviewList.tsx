"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Author } from "./getAuthors";
import s from "./authors.module.css";

function Avatar({ author }: { author: Author }) {
  const [failed, setFailed] = useState(false);
  const url = author.avatar;
  return url && /^https?:\/\//i.test(url) && !failed ? (
    <Image className={s.avatar} alt="" src={url} width={178} height={178}
      unoptimized onError={() => setFailed(true)} />
  ) : (
    <span className={s.avatar} aria-hidden="true">{author.name.trim()[0]}</span>
  );
}

export default function PreviewList({ authors }: { authors: Author[] }) {
  return (
    <ul className={s.list}>
      {authors.map(author => (
        <li key={author._id}>
          <Avatar author={author} />
          <h2>{author.name}</h2>
          <Link href={`/authors/${encodeURIComponent(author._id)}`}
            prefetch={false} aria-label={`Переглянути профіль — ${author.name}`}>
            Переглянути профіль
          </Link>
        </li>
      ))}
    </ul>
  );
}
