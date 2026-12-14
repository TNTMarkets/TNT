import type { IncomingHttpHeaders } from "node:http";
import { isAPIError } from "better-auth/api";
import { fromNodeHeaders } from "better-auth/node";
import type { GetSession } from "#platform/http/require-user.ts";
import type { Auth } from "./auth.ts";

export function createSessionHttp(auth: Auth) {
  const getSession: GetSession = async (
    headers,
    res,
    { refresh = true } = {},
  ) => {
    let result;
    try {
      result = await auth.api.getSession({
        headers: fromNodeHeaders(headers),
        query: { disableRefresh: !refresh },
        returnHeaders: true,
      });
    } catch (error) {
      // Refreshing fails if another device logged out everywhere a moment ago
      if (isAPIError(error) && error.statusCode === 401) return null;
      throw error;
    }
    const { headers: out, response } = result;
    // Keep the refreshed session cookie
    const cookies = out.getSetCookie();
    if (cookies.length > 0) res.append("set-cookie", cookies);
    return response
      ? { userId: response.user.id, sessionId: response.session.id }
      : null;
  };
  // Better Auth's sign-out clears every session cookie it sets
  const clearSessionCookies = async (headers: IncomingHttpHeaders) => {
    const { headers: out } = await auth.api.signOut({
      headers: fromNodeHeaders(headers),
      returnHeaders: true,
    });
    return out.getSetCookie();
  };
  return { getSession, clearSessionCookies };
}
