import { eq } from "drizzle-orm";
import { inject } from "vitest";
import type { BetterAuthPlugin } from "better-auth";
import { testUtils, type TestHelpers } from "better-auth/plugins";
import type { Db } from "#platform/db/db.ts";
import { createApp } from "#app/create-app.ts";
import {
  avatarsNamespace,
  createAccountsModule,
  createAuth,
} from "#modules/accounts/index.ts";
import { sessions } from "#modules/accounts/schema.ts";
import { imageRoutes } from "#platform/images/routes.ts";
import { createStorage, type Storage } from "#platform/storage/storage.ts";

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
  {
    plugins = [],
    storage = createStorage(inject("storageConfig")),
    logError = console.error,
  }: {
    plugins?: BetterAuthPlugin[];
    storage?: Storage;
    logError?: (error: unknown) => void;
  } = {},
) {
  await storage.ensureBucket();
  const auth = createAuth({
    db,
    config: testAuthConfig,
    plugins: [testUtils(), ...plugins],
  });
  const accounts = createAccountsModule({ db, auth, storage, logError });
  const app = createApp({
    db,
    logError,
    auth: accounts.authHandler,
    modules: [
      accounts,
      { router: imageRoutes({ storage, namespaces: [avatarsNamespace] }) },
    ],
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
