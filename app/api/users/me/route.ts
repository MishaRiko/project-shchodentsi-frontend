import { forwardBackendRequest } from "@/lib/backend";

export function GET(request: Request) {
  return forwardBackendRequest(request, "/api/users/me", "GET");
}
