import type { IncomingHttpHeaders } from "node:http";
import type { RequestHandler, Response } from "express";
import { HttpError } from "./errors.ts";

export type GetUserId = (
  headers: IncomingHttpHeaders,
  res: Response,
) => Promise<string | null>;

// TODO: TNT-31 — use for protected listing routes
export function requireUser(getUserId: GetUserId): RequestHandler {
  return async (req, res, next) => {
    const userId = await getUserId(req.headers, res);
    if (!userId) throw new HttpError(401, "unauthorized");
    res.locals["userId"] = userId;
    next();
  };
}

export function getCurrentUserId(res: Response): string {
  const userId: unknown = res.locals["userId"];
  if (typeof userId !== "string") {
    throw new Error("getCurrentUserId needs requireUser before the route");
  }
  return userId;
}

export function allowGuest(getUserId: GetUserId): RequestHandler {
  return async (req, res, next) => {
    res.locals["userId"] = await getUserId(req.headers, res);
    next();
  };
}

export function findCurrentUserId(res: Response): string | null {
  const userId: unknown = res.locals["userId"];
  if (userId === undefined) {
    throw new Error("findCurrentUserId needs allowGuest before the route");
  }
  return typeof userId === "string" ? userId : null;
}

export type GetSession = (
  headers: IncomingHttpHeaders,
  res: Response,
  options?: { refresh?: boolean },
) => Promise<{ userId: string; sessionId: string } | null>;

export function requireSession(
  getSession: GetSession,
  options?: { refresh?: boolean },
): RequestHandler {
  return async (req, res, next) => {
    const session = await getSession(req.headers, res, options);
    if (!session) throw new HttpError(401, "unauthorized");
    res.locals["userId"] = session.userId;
    res.locals["sessionId"] = session.sessionId;
    next();
  };
}

export function getCurrentSessionId(res: Response): string {
  const sessionId: unknown = res.locals["sessionId"];
  if (typeof sessionId !== "string") {
    throw new Error(
      "getCurrentSessionId needs requireSession before the route",
    );
  }
  return sessionId;
}
