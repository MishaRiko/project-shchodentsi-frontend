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

export async function POST(request: Request) {
  const backendUrl = process.env.BACKEND_URL;
  const incomingCookie = request.headers.get('cookie');

  const responseHeaders = new Headers({ 'Cache-Control': 'no-store' });

  if (!backendUrl) {
    return Response.json(
      { message: 'Сервіс авторизації тимчасово недоступний.' },
      { status: 500, headers: responseHeaders }
    );
  }

  if (!incomingCookie) {
    clearAuthCookies(responseHeaders);
    return new Response(null, {
      status: 204,
      headers: responseHeaders,
    });
  }

  try {
    const upstream = await fetch(new URL('/api/auth/logout', backendUrl), {
      method: 'POST',
      headers: {
        Cookie: incomingCookie,
      },
      redirect: 'error',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (upstream.status === 401) {
      clearAuthCookies(responseHeaders);
      return new Response(null, {
        status: 204,
        headers: responseHeaders,
      });
    }

    if (!upstream.ok) {
      return Response.json(
        { message: 'Не вдалося завершити сесію на сервері. Спробуйте ще раз.' },
        { status: upstream.status, headers: responseHeaders }
      );
    }

    const upstreamCookies = upstream.headers.getSetCookie();
    if (upstreamCookies.length > 0) {
      for (const cookie of upstreamCookies) {
        responseHeaders.append('Set-Cookie', cookie);
      }
    } else {
      clearAuthCookies(responseHeaders);
    }

    return new Response(null, {
      status: 204,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      {
        message:
          'Не вдалося підключитися до сервера для виходу. Спробуйте ще раз.',
      },
      { status: 502, headers: responseHeaders }
    );
  }
}
