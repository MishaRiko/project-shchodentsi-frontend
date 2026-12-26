const requestTimeoutMs = 60_000;

function registrationError(message: string, status: number) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request) {
  const contentType = request.headers
    .get('content-type')
    ?.split(';')[0]
    .trim()
    .toLowerCase();

  if (contentType !== 'application/json') {
    return registrationError('Очікуються дані у форматі JSON.', 415);
  }

  const body: unknown = await request.json().catch(() => null);

  if (body === null) {
    return registrationError('Перевірте введені дані та спробуйте ще раз.', 400);
  }

  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return registrationError('Сервіс реєстрації тимчасово недоступний.', 500);
  }

  try {
    const upstream = await fetch(new URL('/api/auth/register', backendUrl), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (!upstream.ok) {
      if (upstream.status === 409) {
        return registrationError('Ця пошта вже зареєстрована.', 409);
      }

      if (upstream.status === 400 || upstream.status === 422) {
        const details = await upstream.json().catch(() => null);
        const invalidFields: unknown = details?.validation?.body?.keys;

        if (Array.isArray(invalidFields) && invalidFields.includes('email')) {
          return Response.json(
            {
              field: 'email',
              message: 'Введіть коректну пошту, наприклад name@example.com.',
            },
            { status: upstream.status },
          );
        }

        return registrationError(
          'Перевірте введені дані та спробуйте ще раз.',
          upstream.status,
        );
      }

      return registrationError(
        'Не вдалося зареєструватися. Спробуйте ще раз.',
        upstream.status,
      );
    }

    const cookies = upstream.headers.getSetCookie();

    if (cookies.length === 0) {
      return registrationError('Не вдалося встановити сесію після реєстрації.', 502);
    }

    const headers = new Headers({ 'Cache-Control': 'no-store' });
    for (const cookie of cookies) {
      headers.append('Set-Cookie', cookie);
    }

    return Response.json(await upstream.json(), { status: upstream.status, headers });
  } catch {
    return registrationError('Не вдалося підключитися до сервера. Спробуйте ще раз.', 502);
  }
}
