import { expect } from "vitest";
import type { Db } from "#platform/db/db.ts";
import { dbTest } from "#test/db.ts";
import { request } from "#test/http.ts";
import { validListingValues } from "#test/listings.ts";
import { createApp } from "#app/create-app.ts";
import { createListingsModule } from "#modules/listings/index.ts";
import { listings } from "./schema.ts";

function getListing(db: Db, id: string) {
  return request(createApp({ db, modules: [createListingsModule({ db })] }), {
    path: `/api/listings/${id}`,
  });
}

dbTest("GET /api/listings/:id answers the listing", async ({ db }) => {
  const values = await validListingValues(db);
  const [inserted] = await db.insert(listings).values(values).returning();
  if (!inserted) throw new Error("listing not inserted");

  expect(await getListing(db, inserted.id)).toEqual({
    status: 200,
    body: {
      listing: {
        id: inserted.id,
        sellerId: values.sellerId,
        categoryId: values.categoryId,
        title: "Dune",
        description: "Paperback, read once",
        priceCents: 1500,
        location: "Kyiv",
        createdAt: inserted.createdAt.toISOString(),
        updatedAt: inserted.updatedAt.toISOString(),
      },
    },
  });
});

dbTest(
  "GET /api/listings/:id answers 404 for a missing one",
  async ({ db }) => {
    expect(
      await getListing(db, "01900000-0000-7000-8000-000000000000"),
    ).toEqual({
      status: 404,
      body: { error: { code: "listing_not_found" } },
    });
  },
);
