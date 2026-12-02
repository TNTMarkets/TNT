import { z } from "zod";

export const categorySchema = z.object({
  id: z.uuid(),
  slug: z.string(),
});
export type Category = z.infer<typeof categorySchema>;

export const categoriesResponseSchema = z.object({
  categories: z.array(categorySchema),
});
export type CategoriesResponse = z.infer<typeof categoriesResponseSchema>;

export const listingSchema = z.object({
  id: z.uuid(),
  sellerId: z.uuid(),
  categoryId: z.uuid(),
  title: z.string(),
  description: z.string(),
  priceCents: z.int().nonnegative(),
  location: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type Listing = z.infer<typeof listingSchema>;

// Any string: a malformed id is a missing listing (404), not a bad request
export const listingParamsSchema = z.object({
  id: z.string(),
});

export const listingResponseSchema = z.object({
  listing: listingSchema,
});
export type ListingResponse = z.infer<typeof listingResponseSchema>;
