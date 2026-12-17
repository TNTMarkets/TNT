import express, { Router } from "express";
import { avatarResponseSchema } from "@tnt/api-schemas/accounts";
import type { Db } from "#platform/db/db.ts";
import {
  getCurrentUserId,
  requireUser,
  type GetSession,
} from "#platform/http/require-user.ts";
import type { Storage } from "#platform/storage/storage.ts";
import { avatarsNamespace } from "./namespace.ts";
import { deleteUserAvatar, updateUserAvatar } from "./queries.ts";

export function avatarRoutes({
  db,
  storage,
  logError,
  getSession,
}: {
  db: Db;
  storage: Storage;
  logError: (error: unknown) => void;
  getSession: GetSession;
}): Router {
  const router = Router();

  router.put(
    "/me/avatar",
    requireUser(getSession),
    express.raw({ type: () => true, limit: avatarsNamespace.maxBytes }),
    async (req, res) => {
      const body: unknown = req.body;
      const bytes = body instanceof Uint8Array ? body : new Uint8Array();
      const avatar = await updateUserAvatar(
        { db, storage, logError },
        getCurrentUserId(res),
        bytes,
      );
      res.json(avatarResponseSchema.parse({ avatar }));
    },
  );

  router.delete("/me/avatar", requireUser(getSession), async (_req, res) => {
    await deleteUserAvatar({ db, storage, logError }, getCurrentUserId(res));
    res.status(204).end();
  });

  return router;
}
