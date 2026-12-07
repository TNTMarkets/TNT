import { Router } from "express";
import { sessionsResponseSchema } from "@tnt/api-schemas/accounts";

export function sessionRoutes(): Router {
  const router = Router();

  router.get("/sessions", (_req, res) => {
    res.json(sessionsResponseSchema.parse({ sessions: [] }));
  });

  router.delete("/sessions", (_req, res) => {
    res.status(204).end();
  });

  return router;
}
