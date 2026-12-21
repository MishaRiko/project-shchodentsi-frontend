import { NextResponse } from 'next/server';
import type { ArticleDetailsData } from '@/types/article';

// У .env.local: API_URL=http://localhost:4000/api (адреса бекенду без слеша в кінці)
const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;

// TODO: підігнати під реальний JSON з BE-10 (назви полів — припущення)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(raw: any): ArticleDetailsData {
  const a = raw.author;
  const authorName =
    typeof a === 'string'
      ? a
      : [a?.firstName ?? a?.name, a?.lastName].filter(Boolean).join(' ') ||
        raw.authorName ||
        'Невідомий автор';

  return {
    id: String(raw._id ?? raw.id),
    title: raw.title ?? '',
    content: raw.article ?? raw.content ?? raw.text ?? '',
    img: raw.img ?? raw.image ?? raw.imageUrl ?? '',
    date: raw.date ?? raw.createdAt ?? '',
    authorName,
  };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ articleId: string }> }
) {
  const { articleId } = await params;

  if (!articleId) {
    return NextResponse.json(
      { message: 'articleId is required' },
      { status: 400 }
    );
  }
  if (!API_URL) {
    return NextResponse.json(
      { message: 'API_URL is not configured' },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(
      `${API_URL}/articles/${encodeURIComponent(articleId)}`,
      { cache: 'no-store' }
    );

    if (res.status === 404 || res.status === 400) {
      // 400 зазвичай означає невалідний ObjectId, для користувача це "не знайдено"
      return NextResponse.json(
        { message: 'Article not found' },
        { status: 404 }
      );
    }
    if (!res.ok) {
      return NextResponse.json(
        { message: 'Failed to fetch article' },
        { status: res.status }
      );
    }

    const json = await res.json();
    return NextResponse.json(normalize(json.data ?? json));
  } catch {
    return NextResponse.json(
      { message: 'Backend is unavailable' },
      { status: 502 }
    );
  }
}
