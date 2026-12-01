import type { Db } from "#platform/db/db.ts";
import { categories, listings } from "#modules/listings/schema.ts";
import { insertTestUser } from "./users.ts";

export async function validListingValues(
  db: Db,
): Promise<typeof listings.$inferInsert> {
  const seller = await insertTestUser(db);
  const [category] = await db
    .insert(categories)
    .values({ slug: "books" })
    .returning({ id: categories.id });
  if (!category) throw new Error("category not inserted");
  return {
    sellerId: seller.id,
    categoryId: category.id,
    title: "Dune",
    description: "Paperback, read once",
    priceCents: 1500,
    location: "Kyiv",
  };
}
