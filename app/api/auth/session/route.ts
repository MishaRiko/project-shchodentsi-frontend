const requestTimeoutMs = 60_000;

function clearAuthCookies(headers: Headers) {
  const cookieNames = ['accessToken', 'refreshToken', 'sessionId'];
  for (const name of cookieNames) {
    headers.append(
      'Set-Cookie',
      `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None`
    );
  }
}

function sessionError(message: string, status: number, headers?: Headers) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('Cache-Control', 'no-store');
  return Response.json({ message }, { status, headers: responseHeaders });
}

function emptySession(headers?: Headers, shouldClearCookies = false) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('Cache-Control', 'no-store');
  if (shouldClearCookies) {
    clearAuthCookies(responseHeaders);
  }
  return Response.json(
    { user: null },
    { status: 200, headers: responseHeaders }
  );
}

function isUnauthorizedStatus(status: number): boolean {
  return status === 401 || status === 403;
}

function buildCookieHeader(setCookies: string[]): string {
  return setCookies
    .map(cookie => cookie.split(';')[0].trim())
    .filter(Boolean)
    .join('; ');
}

export async function GET(request: Request) {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return sessionError('Сервіс авторизації тимчасово недоступний.', 500);
  }

  const incomingCookie = request.headers.get('cookie');

  if (!incomingCookie) {
    return emptySession();
  }

  try {
    const meResponse = await fetch(new URL('/api/users/me', backendUrl), {
      method: 'GET',
      headers: {
        Cookie: incomingCookie,
      },
      redirect: 'error',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (meResponse.ok) {
      const data = await meResponse.json();
      return Response.json(data, {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    if (!isUnauthorizedStatus(meResponse.status)) {
      return sessionError(
        'Не вдалося перевірити сесію. Спробуйте ще раз.',
        meResponse.status
      );
    }

    const refreshResponse = await fetch(
      new URL('/api/auth/refresh', backendUrl),
      {
        method: 'POST',
        headers: {
          Cookie: incomingCookie,
        },
        redirect: 'error',
        signal: AbortSignal.timeout(requestTimeoutMs),
      }
    );

    if (!refreshResponse.ok) {
      if (isUnauthorizedStatus(refreshResponse.status)) {
        return emptySession(undefined, true);
      }

      return sessionError(
        'Сервер авторизації тимчасово недоступний. Спробуйте пізніше.',
        refreshResponse.status
      );
    }

    const newCookies = refreshResponse.headers.getSetCookie();

    if (newCookies.length === 0) {
      return sessionError('Не вдалося оновити сесію.', 502);
    }

    const responseHeaders = new Headers({ 'Cache-Control': 'no-store' });
    for (const cookie of newCookies) {
      responseHeaders.append('Set-Cookie', cookie);
    }

    const updatedCookieHeader = buildCookieHeader(newCookies);
    const retryMeResponse = await fetch(new URL('/api/users/me', backendUrl), {
      method: 'GET',
      headers: {
        Cookie: updatedCookieHeader,
      },
      redirect: 'error',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (!retryMeResponse.ok) {
      if (isUnauthorizedStatus(retryMeResponse.status)) {
        return emptySession(responseHeaders, true);
      }

      return sessionError(
        'Не вдалося отримати дані користувача.',
        retryMeResponse.status,
        responseHeaders
      );
    }

    const userData = await retryMeResponse.json();
    return Response.json(userData, {
      status: 200,
      headers: responseHeaders,
    });
  } catch {
    return sessionError(
      'Не вдалося підключитися до сервера. Спробуйте ще раз.',
      502
    );
  }
}
