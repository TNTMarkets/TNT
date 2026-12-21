import type { RequestListener } from "node:http";
import { expect, vi } from "vitest";
import { z } from "zod";
import type { SignInProvider } from "@tnt/api-schemas/accounts";
import { INTRA42_API } from "#modules/accounts/auth/providers/42.ts";
import { testAuthConfig } from "#test/accounts.ts";
import { request, requestWithHeaders } from "#test/http.ts";

type ProviderAccount = {
  name: string;
  email: string;
  photo: string;
  emailVerified?: boolean;
};

export async function signInWith(
  app: RequestListener,
  provider: SignInProvider,
  account: ProviderAccount,
) {
  const start = await requestWithHeaders(app, {
    method: "POST",
    path: "/api/auth/sign-in/social",
    body: {
      provider,
      callbackURL: "/account",
      errorCallbackURL: "/auth/sign-in",
    },
    headers: { origin: testAuthConfig.baseURL },
  });
  expect(start.status).toBe(200);
  const { url } = z.object({ url: z.string() }).parse(start.body);
  const state = new URL(url).searchParams.get("state") ?? "";

  const answers = providerAnswers[provider](account);
  const realFetch = globalThis.fetch;
  const fetchSpy = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation((input, init) => {
      const answer =
        answers[input instanceof Request ? input.url : String(input)];
      return answer
        ? Promise.resolve(Response.json(answer))
        : realFetch(input, init);
    });
  try {
    const query = new URLSearchParams({ code: "test-code", state });
    const callback = await requestWithHeaders(app, {
      path: `/api/auth/callback/${provider}?${query.toString()}`,
      headers: { cookie: cookieHeader(start.headers) },
    });
    const { body: me } = await request(app, {
      path: "/api/me",
      headers: { cookie: cookieHeader(callback.headers) },
    });
    return { location: callback.headers.get("location"), me };
  } finally {
    fetchSpy.mockRestore();
  }
}

type EmailAccount = { name: string; email: string; password: string };

export function signUpWithEmail(app: RequestListener, account: EmailAccount) {
  return sendCredentials(app, "/api/auth/sign-up/email", account);
}

export function signInWithEmail(
  app: RequestListener,
  { email, password }: Pick<EmailAccount, "email" | "password">,
) {
  return sendCredentials(app, "/api/auth/sign-in/email", { email, password });
}

async function sendCredentials(
  app: RequestListener,
  path: string,
  body: object,
) {
  const res = await requestWithHeaders(app, {
    method: "POST",
    path,
    body,
    headers: { origin: testAuthConfig.baseURL },
  });
  const { body: me } = await request(app, {
    path: "/api/me",
    headers: { cookie: cookieHeader(res.headers) },
  });
  return { status: res.status, body: res.body, me };
}

const token = { access_token: "test-access-token", token_type: "Bearer" };

const providerAnswers: Record<
  SignInProvider,
  (account: ProviderAccount) => Record<string, object>
> = {
  "42": ({ name, email, photo }) => ({
    [`${INTRA42_API}/oauth/token`]: token,
    [`${INTRA42_API}/v2/me`]: {
      id: 42,
      login: "login",
      displayname: name,
      email,
      image: { link: photo },
    },
  }),
  google: ({ name, email, photo, emailVerified = true }) => ({
    "https://oauth2.googleapis.com/token": {
      ...token,
      id_token: unsignedJwt({
        sub: "google-id",
        name,
        email,
        email_verified: emailVerified,
        picture: photo,
      }),
    },
  }),
};

function unsignedJwt(claims: object) {
  const encode = (part: object) =>
    Buffer.from(JSON.stringify(part)).toString("base64url");
  return `${encode({ alg: "RS256" })}.${encode(claims)}.test-signature`;
}

function cookieHeader(headers: Headers) {
  return headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}
