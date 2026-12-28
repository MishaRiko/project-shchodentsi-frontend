type BackendMethod = "GET" | "POST" | "DELETE";
const requestTimeoutMs = 60_000;

export async function forwardBackendRequest(
  request: Request,
  path: string,
  method: BackendMethod,
) {
  const backendUrl = process.env.BACKEND_URL;

  if (!backendUrl) {
    return Response.json(
      { message: "Сервіс тимчасово недоступний." },
      { status: 500 },
    );
  }

  const cookie = request.headers.get("cookie");

  try {
    const headers = new Headers();
    if (cookie) {
      headers.set("cookie", cookie);
    }

    const backendResponse = await fetch(new URL(path, backendUrl), {
      method,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
    const body = await backendResponse.text();
    const responseHeaders = new Headers({
      "Cache-Control": "no-store",
    });
    const contentType = backendResponse.headers.get("content-type");
    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }

    return new Response(body || null, {
      status: backendResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Backend request failed", error);
    return Response.json(
      { message: "Не вдалося підключитися до сервера." },
      {
        status:
          error instanceof Error && error.name === "TimeoutError" ? 504 : 502,
      },
    );
  }
}
