import { Router } from "express";
import { toNodeHandler } from "better-auth/node";
import type { Db } from "#platform/db/db.ts";
import type { Storage } from "#platform/storage/storage.ts";
import type { Auth } from "./auth/auth.ts";
import { authRoutes } from "./auth/routes.ts";
import { createSessionHttp } from "./auth/session-http.ts";
import { avatarRoutes } from "./avatar/routes.ts";
import { sessionRoutes } from "./sessions/routes.ts";

export function createAccountsModule({
  db,
  auth,
  storage,
  logError = console.error,
}: {
  db: Db;
  auth: Auth;
  storage: Storage;
  logError?: (error: unknown) => void;
}) {
  const { getSession, clearSessionCookies } = createSessionHttp(auth);
  const router = Router();
  router.use(authRoutes({ db, getSession }));
  router.use(sessionRoutes({ db, getSession, clearSessionCookies }));
  router.use(avatarRoutes({ db, storage, logError, getSession }));
  return { router, authHandler: toNodeHandler(auth), getSession };
}

export { createAuth } from "./auth/auth.ts";
export { avatarsNamespace } from "./avatar/namespace.ts";
export { authConfigFromEnv, type AuthConfig } from "./auth/config.ts";
export { hasUsers } from "./auth/queries.ts";
export { demoPassword, seedAccounts } from "./seed.ts";
