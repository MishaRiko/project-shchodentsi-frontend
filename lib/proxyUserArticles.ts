const requestTimeoutMs = 60_000;

function proxyError(message: string, status: number) {
  return Response.json(
    { message },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

/**
 * Серверний проксі до приватних ендпоінтів BE-08.
 * Передає на бекенд cookies авторизації та параметри пагінації.
 */
export async function proxyUserArticles(
  request: Request,
  backendPath: 'articles' | 'saved-articles'
) {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return proxyError('Сервіс тимчасово недоступний.', 500);
  }

  const { searchParams } = new URL(request.url);

  try {
    const url = new URL(`/api/users/me/${backendPath}`, backendUrl);

    for (const key of ['page', 'perPage']) {
      const value = searchParams.get(key);
      if (value) {
        url.searchParams.set(key, value);
      }
    }

    const upstream = await fetch(url, {
      headers: { Cookie: request.headers.get('cookie') ?? '' },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (!upstream.ok) {
      return proxyError(
        'Не вдалося отримати статті. Спробуйте ще раз.',
        upstream.status
      );
    }

    return Response.json(await upstream.json(), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return proxyError('Сервер не відповів вчасно. Спробуйте ще раз.', 504);
    }

    return proxyError(
      'Не вдалося підключитися до сервера. Спробуйте ще раз.',
      502
    );
  }
}
