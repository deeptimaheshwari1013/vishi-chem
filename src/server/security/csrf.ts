import { getServerEnv } from "@/server/config/env";

/**
 * Verifies Origin/Referer on state-changing API requests (POST, PUT, PATCH, DELETE)
 * to mitigate cross-site request forgery alongside SameSite=Lax cookies.
 */
export function isTrustedOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    // Allow non-browser server-to-server calls without Origin header in dev/test only
    return getServerEnv().NODE_ENV !== "production";
  }

  const appOrigin = new URL(getServerEnv().APP_URL).origin;
  const host = request.headers.get("host");

  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.origin === appOrigin) return true;
    if (host && parsedOrigin.host === host) return true;
    return false;
  } catch {
    return false;
  }
}
