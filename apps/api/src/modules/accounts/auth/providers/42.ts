import type { GenericOAuthConfig } from "better-auth/plugins";
import { z } from "zod";
import type { SignInProvider } from "@tnt/api-schemas/accounts";
import type { OAuthClient } from "#modules/accounts/auth/config.ts";

export const INTRA42_API = "https://api.intra.42.fr";

const profileSchema = z.object({
  id: z.number(),
  login: z.string(),
  displayname: z.string().nullish(),
  email: z.string(),
  image: z.object({ link: z.string().nullish() }).nullish(),
});

export function intra42Provider(client: OAuthClient): GenericOAuthConfig {
  return {
    providerId: "42" satisfies SignInProvider,
    ...client,
    authorizationUrl: `${INTRA42_API}/oauth/authorize`,
    tokenUrl: `${INTRA42_API}/oauth/token`,
    scopes: ["public"],
    // Better Auth can load the profile itself (userInfoUrl), but then 42's photo gets lost
    getUserInfo: async ({ accessToken }) => {
      const res = await fetch(`${INTRA42_API}/v2/me`, {
        headers: { authorization: `Bearer ${accessToken ?? ""}` },
      });
      if (!res.ok) return null;
      const { success, data } = profileSchema.safeParse(await res.json());
      if (!success) return null;
      return {
        id: data.id,
        name: data.displayname ?? data.login,
        email: data.email,
        // 42 verifies emails
        emailVerified: true,
        image: data.image?.link ?? undefined,
      };
    },
  };
}
