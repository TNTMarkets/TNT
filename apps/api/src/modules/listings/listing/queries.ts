import { eq } from "drizzle-orm";
import { z } from "zod";
import type { Listing } from "@tnt/api-schemas/listings";
import type { Db } from "#platform/db/db.ts";
import { HttpError } from "#platform/http/errors.ts";
import { listings } from "./schema.ts";

export async function getListingById(db: Db, id: string): Promise<Listing> {
  // Postgres rejects a malformed uuid with an error; to the caller it's just a missing listing
  if (!z.uuid().safeParse(id).success) {
    throw new HttpError(404, "listing_not_found");
  }
  const [listing] = await db.select().from(listings).where(eq(listings.id, id));
  if (!listing) throw new HttpError(404, "listing_not_found");
  return {
    ...listing,
    createdAt: listing.createdAt.toISOString(),
    updatedAt: listing.updatedAt.toISOString(),
  };
}
