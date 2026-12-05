import { Router } from "express";
import type { AppModule } from "#platform/http/module.ts";
import type { Db } from "#platform/db/db.ts";
import { categoriesRoutes } from "./categories/routes.ts";
import { listingRoutes } from "./listing/routes.ts";

export function createListingsModule({ db }: { db: Db }): AppModule {
  const router = Router();
  router.use(categoriesRoutes({ db }));
  router.use(listingRoutes({ db }));
  return { router };
}

export { seedListings } from "./seed.ts";
