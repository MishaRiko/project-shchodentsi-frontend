import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const category = searchParams.get('category');
  const page = searchParams.get('page') ?? '1';
  const perPage = searchParams.get('perPage') ?? '3';

  if (!category || !/^[a-f\d]{24}$/i.test(category)) {
    return NextResponse.json(
      { message: 'Некоректний ідентифікатор категорії.' },
      { status: 400 }
    );
  }

  if (
    !/^[1-9]\d*$/.test(page) ||
    !Number.isSafeInteger(Number(page)) ||
    !/^[1-9]\d*$/.test(perPage) ||
    Number(perPage) > 100
  ) {
    return NextResponse.json(
      { message: 'Некоректні параметри пагінації.' },
      { status: 400 }
    );
  }

  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return NextResponse.json(
      { message: 'Сервіс тимчасово недоступний.' },
      { status: 500 }
    );
  }

  try {
    const url = new URL('/api/articles/recommended', backendUrl);

    url.searchParams.set('category', category);
    url.searchParams.set('page', page);
    url.searchParams.set('perPage', perPage);

    const response = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: 'Не вдалося отримати рекомендовані статті.' },
        { status: response.status }
      );
    }

    const data = await response.json();

    if (!Array.isArray(data?.data)) {
      return NextResponse.json(
        { message: 'Некоректна відповідь сервера.' },
        { status: 502 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return NextResponse.json(
        { message: 'Час очікування відповіді сервера вичерпано.' },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { message: 'Не вдалося підключитися до сервера.' },
      { status: 502 }
    );
  }
}
