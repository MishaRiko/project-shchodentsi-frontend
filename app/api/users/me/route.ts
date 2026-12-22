import { forwardBackendRequest } from "@/lib/backend";

export function GET(request: Request) {
  return forwardBackendRequest(request, "/users/me", "GET");
}
