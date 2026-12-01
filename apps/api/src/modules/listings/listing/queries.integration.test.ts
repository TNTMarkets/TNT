import { expect } from "vitest";
import { dbTest } from "#test/db.ts";
import { validListingValues } from "#test/listings.ts";
import { getListingById } from "./queries.ts";
import { listings } from "./schema.ts";

dbTest("getListingById returns the listing", async ({ db }) => {
  const values = await validListingValues(db);
  const [inserted] = await db.insert(listings).values(values).returning();
  if (!inserted) throw new Error("listing not inserted");

  expect(await getListingById(db, inserted.id)).toEqual({
    id: inserted.id,
    sellerId: values.sellerId,
    categoryId: values.categoryId,
    title: "Dune",
    description: "Paperback, read once",
    priceCents: 1500,
    location: "Kyiv",
    createdAt: inserted.createdAt.toISOString(),
    updatedAt: inserted.updatedAt.toISOString(),
  });
});

dbTest.for(["01900000-0000-7000-8000-000000000000", "not-a-uuid"])(
  "getListingById(%j) fails with 404 listing_not_found",
  async (id, { db }) => {
    await expect(getListingById(db, id)).rejects.toMatchObject({
      status: 404,
      code: "listing_not_found",
    });
  },
);
