import { Router } from "express";
import { toNodeHandler } from "better-auth/node";
import type { Db } from "#platform/db/db.ts";
import type { Auth } from "./auth/auth.ts";
import { authRoutes } from "./auth/routes.ts";
import { createSessionHttp } from "./auth/session-http.ts";
import { sessionRoutes } from "./sessions/routes.ts";

export function createAccountsModule({ db, auth }: { db: Db; auth: Auth }) {
  const { getSession, clearSessionCookies } = createSessionHttp(auth);
  const router = Router();
  router.use(authRoutes({ db, getSession }));
  router.use(sessionRoutes({ db, getSession, clearSessionCookies }));
  return { router, authHandler: toNodeHandler(auth), getSession };
}

export { createAuth } from "./auth/auth.ts";
export { authConfigFromEnv, type AuthConfig } from "./auth/config.ts";
export { hasUsers } from "./auth/queries.ts";
export { seedAccounts } from "./seed.ts";
