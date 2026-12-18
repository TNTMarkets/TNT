import { QueryClient } from "@tanstack/react-query";
import { shouldRetry } from "#shared/api/request.ts";

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: shouldRetry } },
  });
}
