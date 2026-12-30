import { notFound } from 'next/navigation';
import AuthorInfo from '@/components/AuthorInfo/AuthorInfo';
import MessageNoStories from '@/components/MessageNoStories/MessageNoStories';
import type { Author } from '@/types/author';
import css from './authorPage.module.css';

type Props = {
  params: Promise<{ authorId: string }>;
};

type ProfileResponse = {
  user: Author & { articlesAmount: number };
  articles: { _id: string; title: string }[];
  total: number;
};

async function getProfile(authorId: string): Promise<ProfileResponse | null> {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    throw new Error('Missing BACKEND_URL');
  }

  const url = new URL(`/api/users/${encodeURIComponent(authorId)}`, backendUrl);
  url.searchParams.set('page', '1');
  url.searchParams.set('perPage', '6');

  const res = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });

  if (res.status === 404 || res.status === 400) {
    return null;
  }

  if (!res.ok) {
    throw new Error('Profile unavailable');
  }

  return res.json();
}

export default async function AuthorPage({ params }: Props) {
  const { authorId } = await params;
  const profile = await getProfile(authorId);

  if (!profile) {
    notFound();
  }

  const { user, articles, total } = profile;

  return (
    <section className={css.section}>
      <div className={css.container}>
        <AuthorInfo author={user} label="Статей" count={user.articlesAmount} />

        <h2 className={css.title}>Статті</h2>

        {total === 0 ? (
          <MessageNoStories
            text="Цей користувач ще не публікував статей"
            buttonText="Назад до статей"
            href="/articles"
          />
        ) : (
          <>
            {/* Тут буде HabbitsArticles для статей автора (6 статей, 3/2/1
                колонки, «Показати ще»), коли він зможе приймати authorId. */}
            <ul>
              {articles.map(article => (
                <li key={article._id}>{article.title}</li>
              ))}
            </ul>
            <p>
              Показано {articles.length} з {total}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
