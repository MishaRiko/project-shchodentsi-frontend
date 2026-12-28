import { forwardBackendRequest } from "@/lib/backend";

type RouteContext = {
  params: Promise<{ articleId: string }>;
};

async function updateSavedArticle(
  request: Request,
  context: RouteContext,
  method: "POST" | "DELETE",
) {
  const { articleId } = await context.params;

  if (!articleId) {
    return Response.json(
      { message: "articleId is required" },
      { status: 400 },
    );
  }

  return forwardBackendRequest(
    request,
    `/api/users/saved-articles/${encodeURIComponent(articleId)}`,
    method,
  );
}

export function POST(request: Request, context: RouteContext) {
  return updateSavedArticle(request, context, "POST");
}

export function DELETE(request: Request, context: RouteContext) {
  return updateSavedArticle(request, context, "DELETE");
}
