import { eq } from "drizzle-orm";
import { expect } from "vitest";
import { dbTest } from "#test/db.ts";
import { validListingValues } from "#test/listings.ts";
import { deleteTestUser } from "#test/users.ts";
import { listings } from "./schema.ts";

const CHECK_VIOLATION = "23514";
const FOREIGN_KEY_VIOLATION = "23503";

type ListingChange = Partial<typeof listings.$inferInsert>;

dbTest.for<[string, ListingChange]>([
  ["an empty title", { title: "" }],
  ["a blank title", { title: "   " }],
  ["a title over 120 characters", { title: "a".repeat(121) }],
  ["a description over 5000 characters", { description: "a".repeat(5001) }],
  ["a negative price", { priceCents: -1 }],
  ["a blank location", { location: "   " }],
  ["a location over 100 characters", { location: "a".repeat(101) }],
])("a listing with %s is rejected", async ([, change], { db }) => {
  const values = await validListingValues(db);

  await expect(
    db.insert(listings).values({ ...values, ...change }),
  ).rejects.toMatchObject({ cause: { code: CHECK_VIOLATION } });
});

dbTest("a listing at every limit fits", async ({ db }) => {
  const values = await validListingValues(db);

  await expect(
    db.insert(listings).values({
      ...values,
      title: "a".repeat(120),
      description: "a".repeat(5000),
      priceCents: 0,
      location: "a".repeat(100),
    }),
  ).resolves.toBeDefined();
});

dbTest("a listing needs an existing seller and category", async ({ db }) => {
  const values = await validListingValues(db);
  const missing = "01900000-0000-7000-8000-000000000000";

  await expect(
    db.transaction((tx) =>
      tx.insert(listings).values({ ...values, sellerId: missing }),
    ),
  ).rejects.toMatchObject({ cause: { code: FOREIGN_KEY_VIOLATION } });
  await expect(
    db.transaction((tx) =>
      tx.insert(listings).values({ ...values, categoryId: missing }),
    ),
  ).rejects.toMatchObject({ cause: { code: FOREIGN_KEY_VIOLATION } });
});

dbTest("deleting a seller deletes their listings", async ({ db }) => {
  const values = await validListingValues(db);
  await db.insert(listings).values(values);

  await db.transaction((tx) => deleteTestUser(tx, values.sellerId));

  expect(
    await db
      .select()
      .from(listings)
      .where(eq(listings.sellerId, values.sellerId)),
  ).toEqual([]);
});
