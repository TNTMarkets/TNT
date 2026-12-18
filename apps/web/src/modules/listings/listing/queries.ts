import { queryOptions } from "@tanstack/react-query";
import { listingResponseSchema } from "@tnt/api-schemas/listings";
import { ApiError, getJson } from "#shared/api/request.ts";

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export const listingQuery = (id: string) =>
  queryOptions({
    queryKey: ["listings", "listing", id],
    queryFn: async () =>
      (
        await getJson(
          `/api/listings/${encodeURIComponent(id)}`,
          listingResponseSchema,
        )
      ).listing,
  });
