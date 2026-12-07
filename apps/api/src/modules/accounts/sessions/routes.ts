import type { IncomingHttpHeaders } from "node:http";
import { Router } from "express";
import { sessionsResponseSchema } from "@tnt/api-schemas/accounts";
import type { Db } from "#platform/db/db.ts";
import {
  getCurrentSessionId,
  getCurrentUserId,
  requireSession,
  type GetSession,
} from "#platform/http/require-user.ts";
import { deleteUserSessions, listSessions } from "./queries.ts";

export function sessionRoutes({
  db,
  getSession,
  clearSessionCookies,
}: {
  db: Db;
  getSession: GetSession;
  clearSessionCookies: (headers: IncomingHttpHeaders) => Promise<string[]>;
}): Router {
  const router = Router();

  router.get("/sessions", requireSession(getSession), async (_req, res) => {
    const sessions = await listSessions(db, {
      userId: getCurrentUserId(res),
      currentSessionId: getCurrentSessionId(res),
    });
    res.json(sessionsResponseSchema.parse({ sessions }));
  });

  router.delete(
    "/sessions",
    requireSession(getSession, { refresh: false }),
    async (req, res) => {
      await deleteUserSessions(db, getCurrentUserId(res));
      res.append("set-cookie", await clearSessionCookies(req.headers));
      res.status(204).end();
    },
  );

  return router;
}
