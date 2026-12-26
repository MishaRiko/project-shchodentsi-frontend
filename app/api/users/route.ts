const requestTimeoutMs = 60_000;

function listError(message: string, status: number) {
  return Response.json({ message }, { status });
}

export async function GET(request: Request) {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return listError('Сервіс тимчасово недоступний.', 500);
  }

  const { searchParams } = new URL(request.url);

  try {
    const url = new URL('/api/users', backendUrl);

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

    if (upstream.status === 400) {
      return listError('Некоректні параметри запиту.', 400);
    }

    if (!upstream.ok) {
      return listError(
        'Не вдалося отримати список авторів. Спробуйте ще раз.',
        upstream.status
      );
    }

    return Response.json(await upstream.json(), {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return listError('Сервер не відповів вчасно. Спробуйте ще раз.', 504);
    }

    return listError(
      'Не вдалося підключитися до сервера. Спробуйте ще раз.',
      502
    );
  }
}
