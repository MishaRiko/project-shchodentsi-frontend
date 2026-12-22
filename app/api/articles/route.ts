import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authorized' }, { status: 401 });
  }

  const formData = await req.formData();

  const res = await fetch(`${API_URL}/api/articles`, {
    method: 'POST',
    headers: {
      Cookie: `accessToken=${accessToken}`,
    },
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(
      { message: data.message ?? 'Помилка сервера' },
      { status: res.status },
    );
  }

  return NextResponse.json(data, { status: 201 });
}
