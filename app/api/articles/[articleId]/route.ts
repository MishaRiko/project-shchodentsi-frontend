import { NextResponse } from 'next/server';
import type { ArticleDetailsData } from '@/types/article';

const BACKEND_URL = process.env.BACKEND_URL;

interface BackendArticle {
  _id: string;
  title: string;
  article: string;
  img?: string;
  date?: string;
  author?: {
    name?: string;
  } | null;
}

function normalize(raw: BackendArticle): ArticleDetailsData {
  return {
    id: raw._id,
    title: raw.title,
    content: raw.article,
    img: raw.img ?? '',
    date: raw.date ?? '',
    authorName: raw.author?.name ?? 'Невідомий автор',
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

  if (!BACKEND_URL) {
    return NextResponse.json(
      { message: 'BACKEND_URL is not configured' },
      { status: 500 }
    );
  }

  try {
    const url = new URL(
      `/api/articles/${encodeURIComponent(articleId)}`,
      BACKEND_URL
    );

    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { message: res.status === 404 ? 'Article not found' : 'Failed to fetch article' },
        { status: res.status }
      );
    }

    const json: BackendArticle = await res.json();

    return NextResponse.json(normalize(json));
  } catch {
    return NextResponse.json(
      { message: 'Backend is unavailable' },
      { status: 502 }
    );
  }
}