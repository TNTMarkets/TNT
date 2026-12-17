import { QueryClient } from "@tanstack/react-query";
import { afterEach, expect, test, vi } from "vitest";
import { testUser } from "#shared/testing/fixtures/users.ts";
import { currentUserQuery } from "#modules/accounts/current-user/queries.ts";
import { requireUser } from "#modules/accounts/require-user.ts";
import { logInWithEmail, signUpWithEmail } from "./sign-in-with-email.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

const ada = {
  name: "Ada",
  email: "ada@example.com",
  password: "test-password",
};
const authClient = {
  signIn: { email: () => Promise.resolve() },
  signUp: { email: () => Promise.resolve() },
};

test.for([
  { action: "log in", run: logInWithEmail },
  { action: "sign-up", run: signUpWithEmail },
])("right after $action with email a closed page opens", async ({ run }) => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(currentUserQuery.queryKey, null);
  vi.stubGlobal("fetch", () =>
    Promise.resolve(Response.json({ user: testUser })),
  );

  await run({ authClient, queryClient, ...ada });

  await expect(
    requireUser({
      context: { queryClient },
      location: { href: "/account/settings" },
    }),
  ).resolves.toBeUndefined();
});
