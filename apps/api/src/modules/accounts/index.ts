import type { IncomingHttpHeaders } from "node:http";
import { Router, type Response } from "express";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import type { Db } from "#platform/db/db.ts";
import type { GetUserId } from "#platform/http/require-user.ts";
import type { Auth } from "./auth/auth.ts";
import { authRoutes } from "./auth/routes.ts";
import { sessionRoutes } from "./sessions/routes.ts";

export function createAccountsModule({ db, auth }: { db: Db; auth: Auth }) {
  const getSession = async (headers: IncomingHttpHeaders, res: Response) => {
    const { headers: out, response } = await auth.api.getSession({
      headers: fromNodeHeaders(headers),
      returnHeaders: true,
    });
    // Keep the refreshed session cookie
    const cookies = out.getSetCookie();
    if (cookies.length > 0) res.append("set-cookie", cookies);
    return response
      ? { userId: response.user.id, sessionId: response.session.id }
      : null;
  };
  const getUserId: GetUserId = async (headers, res) =>
    (await getSession(headers, res))?.userId ?? null;
  // Better Auth's sign-out clears every session cookie it sets
  const clearSessionCookies = async (headers: IncomingHttpHeaders) => {
    const { headers: out } = await auth.api.signOut({
      headers: fromNodeHeaders(headers),
      returnHeaders: true,
    });
    return out.getSetCookie();
  };
  const router = Router();
  router.use(authRoutes({ db, getUserId }));
  router.use(sessionRoutes({ db, getSession, clearSessionCookies }));
  return { router, authHandler: toNodeHandler(auth), getUserId };
}

export { createAuth } from "./auth/auth.ts";
export { authConfigFromEnv, type AuthConfig } from "./auth/config.ts";
export { hasUsers } from "./auth/queries.ts";
export { seedAccounts } from "./seed.ts";
