import type { Listing } from "@tnt/api-schemas/listings";
import { testCategories } from "./categories.ts";
import { testUser } from "./users.ts";

export const testListing: Listing = {
  id: "0193a000-0000-7000-8000-000000000101",
  sellerId: testUser.id,
  categoryId: testCategories[1]?.id ?? "",
  title: "Dune, paperback",
  description:
    "Read once, no notes or folded pages.\n\nPick up in Kallio or I can post it.",
  priceCents: 1200,
  location: "Helsinki, Kallio",
  createdAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-20T10:00:00.000Z",
};
