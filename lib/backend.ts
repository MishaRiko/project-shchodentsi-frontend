type BackendMethod = "GET" | "POST" | "DELETE";

export async function forwardBackendRequest(
  request: Request,
  path: string,
  method: BackendMethod,
) {
  const apiUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    return Response.json(
      { message: "API_URL is not configured" },
      { status: 500 },
    );
  }

  const cookie = request.headers.get("cookie");

  try {
    const backendResponse = await fetch(
      `${apiUrl.replace(/\/+$/, "")}${path}`,
      {
        method,
        headers: cookie ? { cookie } : undefined,
        cache: "no-store",
      },
    );
    const body = await backendResponse.text();

    return new Response(body || null, {
      status: backendResponse.status,
      headers: {
        "content-type":
          backendResponse.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    console.error("Backend request failed", error);
    return Response.json(
      { message: "The backend service is unavailable" },
      { status: 502 },
    );
  }
}
