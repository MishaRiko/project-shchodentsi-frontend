import { NextRequest, NextResponse } from 'next/server';

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const page = searchParams.get('page') ?? '1';
  const perPage = searchParams.get('perPage') ?? '10';
  const category = searchParams.get('category');
  const type = searchParams.get('type') ?? 'all';

  if (
    !/^[1-9]\d*$/.test(page) ||
    !Number.isSafeInteger(Number(page)) ||
    !/^[1-9]\d*$/.test(perPage) ||
    !Number.isSafeInteger(Number(perPage)) ||
    Number(perPage) > 100
  ) {
    return NextResponse.json(
      { message: 'Некоректні параметри пагінації.' },
      { status: 400 },
    );
  }

  if (category && !OBJECT_ID_REGEX.test(category)) {
    return NextResponse.json(
      { message: 'Некоректний ідентифікатор категорії.' },
      { status: 400 },
    );
  }

  if (!['all', 'popular'].includes(type)) {
    return NextResponse.json(
      { message: 'Некоректний тип статей.' },
      { status: 400 },
    );
  }

  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return NextResponse.json(
      { message: 'Сервіс тимчасово недоступний.' },
      { status: 500 },
    );
  }

  try {
    const url = new URL('/api/articles', backendUrl);

    url.searchParams.set('page', page);
    url.searchParams.set('perPage', perPage);
    url.searchParams.set('type', type);

    if (category) {
      url.searchParams.set('category', category);
    }

    const response = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: 'Не вдалося отримати статті.' },
        { status: response.status },
      );
    }

    const data = await response.json();

    if (!Array.isArray(data?.data)) {
      return NextResponse.json(
        { message: 'Некоректна відповідь сервера.' },
        { status: 502 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError')
    ) {
      return NextResponse.json(
        { message: 'Час очікування відповіді сервера вичерпано.' },
        { status: 504 },
      );
    }

    return NextResponse.json(
      { message: 'Не вдалося підключитися до сервера.' },
      { status: 502 },
    );
  }
}