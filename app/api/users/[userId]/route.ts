const requestTimeoutMs = 60_000;

function profileError(message: string, status: number) {
  return Response.json({ message }, { status });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return profileError('Сервіс тимчасово недоступний.', 500);
  }

  const { userId } = await params;
  const { searchParams } = new URL(request.url);

  try {
    const url = new URL(`/api/users/${encodeURIComponent(userId)}`, backendUrl);

    for (const key of ['page', 'perPage']) {
      const value = searchParams.get(key);
      if (value) {
        url.searchParams.set(key, value);
      }
    }

    const upstream = await fetch(url, {
      method: 'GET',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (upstream.status === 404) {
      return profileError('Автора не знайдено.', 404);
    }

    if (upstream.status === 400) {
      return profileError(
        'Некоректний ідентифікатор автора або параметри.',
        400
      );
    }

    if (!upstream.ok) {
      return profileError(
        'Не вдалося отримати профіль автора. Спробуйте ще раз.',
        upstream.status
      );
    }

    return Response.json(await upstream.json(), {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return profileError('Сервер не відповів вчасно. Спробуйте ще раз.', 504);
    }

    return profileError(
      'Не вдалося підключитися до сервера. Спробуйте ще раз.',
      502
    );
  }
}
