import type { IncomingHttpHeaders } from "node:http";
import { Router, type RequestHandler, type Response } from "express";
import { sessionsResponseSchema } from "@tnt/api-schemas/accounts";
import type { Db } from "#platform/db/db.ts";
import { HttpError } from "#platform/http/errors.ts";
import { getCurrentUserId } from "#platform/http/require-user.ts";
import { deleteUserSessions, listSessions } from "./queries.ts";

export function sessionRoutes({
  db,
  getSession,
  clearSessionCookies,
}: {
  db: Db;
  getSession: (
    headers: IncomingHttpHeaders,
    res: Response,
  ) => Promise<{ userId: string; sessionId: string } | null>;
  clearSessionCookies: (headers: IncomingHttpHeaders) => Promise<string[]>;
}): Router {
  const router = Router();

  const requireSession: RequestHandler = async (req, res, next) => {
    const session = await getSession(req.headers, res);
    if (!session) throw new HttpError(401, "unauthorized");
    res.locals["userId"] = session.userId;
    res.locals["sessionId"] = session.sessionId;
    next();
  };

  router.get("/sessions", requireSession, async (_req, res) => {
    const sessions = await listSessions(db, {
      userId: getCurrentUserId(res),
      currentSessionId: getCurrentSessionId(res),
    });
    res.json(sessionsResponseSchema.parse({ sessions }));
  });

  router.delete("/sessions", requireSession, async (req, res) => {
    await deleteUserSessions(db, getCurrentUserId(res));
    res.append("set-cookie", await clearSessionCookies(req.headers));
    res.status(204).end();
  });

  return router;
}

function getCurrentSessionId(res: Response): string {
  const sessionId: unknown = res.locals["sessionId"];
  if (typeof sessionId !== "string") {
    throw new Error(
      "getCurrentSessionId needs requireSession before the route",
    );
  }
  return sessionId;
}
