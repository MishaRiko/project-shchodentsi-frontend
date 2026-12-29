import type { User } from '@/types/user';

const requestTimeoutMs = 60_000;
const authCookies = ['accessToken', 'refreshToken', 'sessionId'];

function loginError(message: string, status: number, field?: 'email' | 'password') {
  return Response.json(
    { message, ...(field ? { field } : {}) },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();

  if (contentType !== 'application/json') {
    return loginError('Очікуються дані у форматі JSON.', 415);
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || !('email' in body) || !('password' in body)) {
    return loginError('Перевірте введені дані та спробуйте ще раз.', 400);
  }

  if (typeof body.email !== 'string' || !body.email.trim()) {
    return loginError('Введіть пошту.', 400, 'email');
  }

  if (typeof body.password !== 'string' || !body.password) {
    return loginError('Введіть пароль.', 400, 'password');
  }

  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return loginError('Сервіс авторизації тимчасово недоступний.', 500);
  }

  try {
    const upstream = await fetch(new URL('/api/auth/login', backendUrl), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: body.email.trim(), password: body.password }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(requestTimeoutMs),
    });

    if (!upstream.ok) {
      if (upstream.status === 401 || upstream.status === 403) {
        return loginError('Невірна пошта або пароль.', upstream.status);
      }

      if (upstream.status === 400 || upstream.status === 422) {
        const details = await upstream.json().catch(() => null);
        const invalidFields: unknown = details?.validation?.body?.keys;
        if (Array.isArray(invalidFields)) {
          if (invalidFields.includes('email')) {
            return loginError('Введіть коректну пошту.', upstream.status, 'email');
          }
          if (invalidFields.includes('password')) {
            return loginError('Перевірте введений пароль.', upstream.status, 'password');
          }
        }

        return loginError('Перевірте введені дані та спробуйте ще раз.', upstream.status);
      }

      if (upstream.status === 429) {
        return loginError('Забагато спроб входу. Спробуйте пізніше.', 429);
      }

      return loginError('Не вдалося увійти. Спробуйте ще раз.', upstream.status);
    }

    const cookies = upstream.headers.getSetCookie();
    const hasAuthCookies = authCookies.every(name =>
      cookies.some(cookie => cookie.startsWith(`${name}=`) && cookie.split(';')[0].length > name.length + 1),
    );

    if (!hasAuthCookies) {
      return loginError('Не вдалося встановити сесію після входу.', 502);
    }

    const data: Partial<User> | null = await upstream.json().catch(() => null);
    if (!data || typeof data._id !== 'string' || typeof data.name !== 'string' || typeof data.email !== 'string') {
      return loginError('Не вдалося отримати дані користувача.', 502);
    }

    const user: User = {
      _id: data._id,
      id: data.id,
      name: data.name,
      email: data.email,
      avatar: data.avatar,
      avatarUrl: data.avatarUrl,
      articlesAmount: data.articlesAmount ?? 0,
      savedArticles: data.savedArticles ?? [],
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };

    const headers = new Headers({ 'Cache-Control': 'no-store' });
    for (const cookie of cookies) {
      headers.append('Set-Cookie', cookie);
    }

    return Response.json({ user }, { status: 200, headers });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      return loginError('Сервер не відповідає. Спробуйте ще раз.', 504);
    }

    return loginError('Не вдалося підключитися до сервера. Спробуйте ще раз.', 502);
  }
}
