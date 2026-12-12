import type { GenericOAuthConfig } from "better-auth/plugins";
import type { SignInProvider } from "@tnt/api-schemas/accounts";
import type { OAuthClient } from "#modules/accounts/auth/config.ts";

export const INTRA42_API = "https://api.intra.42.fr";

export function intra42Provider(client: OAuthClient): GenericOAuthConfig {
  return {
    providerId: "42" satisfies SignInProvider,
    ...client,
    authorizationUrl: `${INTRA42_API}/oauth/authorize`,
    tokenUrl: `${INTRA42_API}/oauth/token`,
    scopes: ["public"],
    userInfoUrl: `${INTRA42_API}/v2/me`,
    // No photo: 42 doesn't let other sites show it
    mapProfileToUser: (profile) => ({
      name: String(profile["displayname"] ?? profile["login"]),
      // 42 verifies emails
      emailVerified: true,
    }),
  };
}
