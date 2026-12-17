import { QueryClient } from "@tanstack/react-query";
import { afterEach, expect, test, vi } from "vitest";
import { currentUserQuery } from "#modules/accounts/current-user/queries.ts";
import { requireUser } from "#modules/accounts/require-user.ts";
import { testUser } from "#shared/testing/fixtures/users.ts";
import { signUpWithEmail } from "./sign-up-with-email.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("right after sign-up with email a closed page opens", async () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(currentUserQuery.queryKey, null);
  vi.stubGlobal("fetch", () =>
    Promise.resolve(Response.json({ user: testUser })),
  );

  await signUpWithEmail({
    authClient: { signUp: { email: () => Promise.resolve() } },
    queryClient,
    name: "Ada",
    email: "ada@example.com",
    password: "test-password",
  });

  await expect(
    requireUser({
      context: { queryClient },
      location: { href: "/account/settings" },
    }),
  ).resolves.toBeUndefined();
});
