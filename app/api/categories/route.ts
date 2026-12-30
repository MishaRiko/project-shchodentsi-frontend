import { NextResponse } from 'next/server';

export async function GET() {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return NextResponse.json(
      { message: 'Сервіс тимчасово недоступний.' },
      { status: 500 },
    );
  }

  try {
    const url = new URL('/api/categories', backendUrl);

    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: 'Не вдалося завантажити категорії.' },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { message: 'Помилка підключення до сервера.' },
      { status: 502 },
    );
  }
}