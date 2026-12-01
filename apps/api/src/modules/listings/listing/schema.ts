import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  uuid,
} from "drizzle-orm/pg-core";
import { userIdColumn } from "#modules/accounts/foreign-keys.ts";
import { categories } from "#modules/listings/categories/schema.ts";
import { createdAt, id, updatedAt } from "#platform/db/columns.ts";

export const listings = pgTable(
  "listings",
  {
    id: id(),
    sellerId: userIdColumn("seller_id", { onDelete: "cascade" }).notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    title: text().notNull(),
    description: text().notNull(),
    priceCents: integer("price_cents").notNull(),
    location: text().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    // Postgres doesn't index foreign keys; this keeps a seller's delete and listing lookups fast
    index("listings_seller_id_idx").on(table.sellerId),
    check(
      "listings_title_length",
      sql`btrim(${table.title}) <> '' and char_length(${table.title}) <= 120`,
    ),
    check(
      "listings_description_length",
      sql`char_length(${table.description}) <= 5000`,
    ),
    check("listings_price_not_negative", sql`${table.priceCents} >= 0`),
    check(
      "listings_location_length",
      sql`btrim(${table.location}) <> '' and char_length(${table.location}) <= 100`,
    ),
  ],
);
