import { Router } from "express";
import { meResponseSchema } from "@tnt/api-schemas/accounts";
import type { Db } from "#platform/db/db.ts";
import {
  findCurrentUserId,
  allowGuest,
  type GetSession,
} from "#platform/http/require-user.ts";
import { getCurrentUser } from "./queries.ts";

export function authRoutes({
  db,
  getSession,
}: {
  db: Db;
  getSession: GetSession;
}): Router {
  const router = Router();

  router.get("/me", allowGuest(getSession), async (_req, res) => {
    const user = await getCurrentUser(db, findCurrentUserId(res));
    res.json(meResponseSchema.parse({ user }));
  });

  return router;
}
