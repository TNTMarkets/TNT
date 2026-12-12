import { eq } from "drizzle-orm";
import type { BetterAuthPlugin } from "better-auth";
import { testUtils, type TestHelpers } from "better-auth/plugins";
import type { Db } from "#platform/db/db.ts";
import { createApp } from "#app/create-app.ts";
import { createAccountsModule, createAuth } from "#modules/accounts/index.ts";
import { sessions } from "#modules/accounts/schema.ts";

export const testAuthConfig = {
  baseURL: "http://localhost:3000",
  secret: "test-secret-at-least-32-characters-long",
  intra42: { clientId: "test-client-id", clientSecret: "test-client-secret" },
  google: {
    clientId: "test-google-client-id",
    clientSecret: "test-google-client-secret",
  },
};

export async function setupAccounts(
  db: Db,
  { plugins = [] }: { plugins?: BetterAuthPlugin[] } = {},
) {
  const auth = createAuth({
    db,
    config: testAuthConfig,
    plugins: [testUtils(), ...plugins],
  });
  const accounts = createAccountsModule({ db, auth });
  const app = createApp({
    db,
    auth: accounts.authHandler,
    modules: [accounts],
  });
  const { test } = (await auth.$context) as unknown as { test: TestHelpers };

  async function createSession(
    userId: string,
    device: { userAgent?: string; updatedAt?: Date; expiresAt?: Date } = {},
  ) {
    const { headers, session } = await test.login({ userId });
    // test.login() ignores Better Auth's own session fields, userAgent and dates included
    if (Object.keys(device).length > 0) {
      await db.update(sessions).set(device).where(eq(sessions.id, session.id));
    }
    return { id: session.id, headers: Object.fromEntries(headers) };
  }

  return { app, createSession };
}

export function beforeSessionUpdate(
  run: () => Promise<unknown>,
): BetterAuthPlugin {
  return {
    id: "before-session-update",
    init: () => ({
      options: {
        databaseHooks: {
          session: {
            update: {
              before: async () => {
                await run();
              },
            },
          },
        },
      },
    }),
  };
}
