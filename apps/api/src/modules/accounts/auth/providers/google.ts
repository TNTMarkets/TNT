import type { BetterAuthOptions } from "better-auth";
import type { OAuthClient } from "#modules/accounts/auth/config.ts";

export function googleProvider(client: OAuthClient) {
  return {
    ...client,
    // Without it Google may sign in the last used account without asking
    prompt: "select_account",
  } satisfies NonNullable<BetterAuthOptions["socialProviders"]>["google"];
}
