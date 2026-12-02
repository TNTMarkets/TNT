import { Router } from "express";
import {
  listingParamsSchema,
  listingResponseSchema,
} from "@tnt/api-schemas/listings";
import type { Db } from "#platform/db/db.ts";
import { parseRequest } from "#platform/http/parse-request.ts";
import { getListingById } from "./queries.ts";

export function listingRoutes({ db }: { db: Db }): Router {
  const router = Router();

  router.get("/listings/:id", async (req, res) => {
    const { id } = parseRequest(listingParamsSchema, req.params);
    const listing = await getListingById(db, id);
    res.json(listingResponseSchema.parse({ listing }));
  });

  return router;
}
