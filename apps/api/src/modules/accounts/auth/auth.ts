import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { genericOAuth } from "better-auth/plugins";
import { AUTH_ERROR_CODES, passwordMinLength } from "@tnt/api-schemas/accounts";
import type { Db } from "#platform/db/db.ts";
import type { AuthConfig } from "./config.ts";
import { intra42Provider } from "./providers/42.ts";
import { googleProvider } from "./providers/google.ts";
import * as schema from "./schema.ts";

export function createAuth({
  db,
  config,
  plugins = [],
}: {
  db: Db;
  config: AuthConfig;
  plugins?: BetterAuthPlugin[];
}) {
  return betterAuth({
    baseURL: config.baseURL,
    secret: config.secret,
    database: drizzleAdapter(db, { provider: "pg", schema, usePlural: true }),
    advanced: { database: { generateId: false } },
    account: { encryptOAuthTokens: true },
    session: { updateAge: 60 * 60 },
    // TODO: TNT-74 — verify the email
    emailAndPassword: { enabled: true, minPasswordLength: passwordMinLength },
    user: {
      // Email check: only for 42 and Google
      validateUserInfo: ({ user, source }) =>
        source.method === "oauth" && !user.emailVerified
          ? { error: AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED }
          : undefined,
    },
    socialProviders: { google: googleProvider(config.google) },
    plugins: [
      genericOAuth({ config: [intra42Provider(config.intra42)] }),
      ...plugins,
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
