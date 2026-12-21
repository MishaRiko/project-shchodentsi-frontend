import type { ArticleDetailsData } from '@/types/article';

export class ArticleNotFoundError extends Error {
  constructor() {
    super('Article not found');
    this.name = 'ArticleNotFoundError';
  }
}

export async function fetchArticleById(
  articleId: string
): Promise<ArticleDetailsData> {
  const res = await fetch(`/api/articles/${encodeURIComponent(articleId)}`);

  if (res.status === 404) throw new ArticleNotFoundError();
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? 'Не вдалося завантажити статтю');
  }
  return res.json();
}
