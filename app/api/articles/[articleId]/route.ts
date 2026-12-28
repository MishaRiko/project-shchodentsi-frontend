
import { NextResponse } from 'next/server';
import type { ArticleDetailsData } from '@/types/article';

const API_URL = process.env.API_URL;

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

    const json: BackendArticle = await res.json();

    return NextResponse.json(normalize(json));
  } catch {
    return NextResponse.json(
      { message: 'Backend is unavailable' },
      { status: 502 }
    );
  }
}
