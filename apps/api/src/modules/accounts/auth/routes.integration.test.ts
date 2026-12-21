import { eq } from "drizzle-orm";
import { expect } from "vitest";
import { z } from "zod";
import { AUTH_ERROR_CODES } from "@tnt/api-schemas/accounts";
import { dbTest } from "#test/db.ts";
import { request, requestWithHeaders } from "#test/http.ts";
import { signInWithEmail, signInWith, signUpWithEmail } from "#test/sign-in.ts";
import { insertTestUser } from "#test/users.ts";
import {
  beforeSessionUpdate,
  setupAccounts,
  testAuthConfig as config,
} from "#test/accounts.ts";
import { accounts, sessions, users } from "./schema.ts";

dbTest("GET /api/me answers no user without a session", async ({ db }) => {
  const { app } = await setupAccounts(db);

  expect(await request(app, { path: "/api/me" })).toEqual({
    status: 200,
    body: { user: null },
  });
});

dbTest("GET /api/me answers the signed-in user", async ({ db }) => {
  const { app, createSession } = await setupAccounts(db);
  const [user] = await db
    .insert(users)
    .values({ name: "Ada", email: "ada@student.42.fr" })
    .returning();
  if (!user) throw new Error("user not inserted");
  const { headers } = await createSession(user.id);

  expect(await request(app, { path: "/api/me", headers })).toEqual({
    status: 200,
    body: { user: { id: user.id, name: "Ada", avatar: null } },
  });
});

dbTest(
  "a session last refreshed over an hour ago is extended and the browser gets the new cookie",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const [user] = await db
      .insert(users)
      .values({ name: "Ada", email: "ada@student.42.fr" })
      .returning();
    if (!user) throw new Error("user not inserted");
    const sessionLifetime = 7 * 24 * 60 * 60 * 1000;
    const refreshedOverAnHourAgo = new Date(
      Date.now() + sessionLifetime - 61 * 60 * 1000,
    );
    const { headers } = await createSession(user.id, {
      expiresAt: refreshedOverAnHourAgo,
    });

    const res = await requestWithHeaders(app, { path: "/api/me", headers });

    expect(res.status).toBe(200);
    expect(res.headers.getSetCookie().join("; ")).toContain(
      "better-auth.session_token=",
    );
  },
);

dbTest(
  "GET /api/me answers no user when the session is deleted while it's refreshed",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db, {
      plugins: [beforeSessionUpdate(() => db.delete(sessions))],
    });
    const user = await insertTestUser(db);
    const inSixDays = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000);
    const { headers } = await createSession(user.id, { expiresAt: inSixDays });

    expect(await request(app, { path: "/api/me", headers })).toEqual({
      status: 200,
      body: { user: null },
    });
  },
);

dbTest.for([
  {
    provider: "42",
    signInPage: "https://api.intra.42.fr/oauth/authorize",
    params: { client_id: "test-client-id" },
  },
  {
    provider: "google",
    signInPage: "https://accounts.google.com/o/oauth2/v2/auth",
    // select_account: Google always asks which account to use
    params: { client_id: "test-google-client-id", prompt: "select_account" },
  },
])(
  "sign-in with $provider sends the user to its page with our app and callback",
  async ({ provider, signInPage, params }, { db }) => {
    const { app } = await setupAccounts(db);

    const { status, body } = await request(app, {
      method: "POST",
      path: "/api/auth/sign-in/social",
      body: { provider },
      headers: { origin: config.baseURL },
    });

    expect(status).toBe(200);
    const url = new URL(z.object({ url: z.string() }).parse(body).url);
    expect(`${url.origin}${url.pathname}`).toBe(signInPage);
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      ...params,
      redirect_uri: `http://localhost:3000/api/auth/callback/${provider}`,
    });
  },
);

dbTest.for([
  { first: "42", second: "google", avatar: null },
  { first: "google", second: "42", avatar: "https://example.com/first.png" },
] as const)(
  "$first and then $second with the same email is one user, with the profile from $first",
  async ({ first, second, avatar }, { db }) => {
    const { app } = await setupAccounts(db);
    const email = "ada@example.com";

    const { me: created } = await signInWith(app, first, {
      email,
      name: "Ada",
      photo: "https://example.com/first.png",
    });
    const { me: returning } = await signInWith(app, second, {
      email,
      name: "Ada Lovelace",
      photo: "https://example.com/second.png",
    });

    expect(created).toMatchObject({ user: { name: "Ada", avatar } });
    expect(returning).toEqual(created);
  },
);

dbTest(
  "sign-in with Google is refused and creates no user when Google hasn't verified the email",
  async ({ db }) => {
    const { app } = await setupAccounts(db);
    const email = "ada@example.com";

    const { location, me } = await signInWith(app, "google", {
      email,
      name: "Ada",
      photo: "https://example.com/ada.png",
      emailVerified: false,
    });

    expect(location).toContain(
      `/auth/sign-in?error=${AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED}`,
    );
    expect(me).toEqual({ user: null });
    expect(await db.$count(users, eq(users.email, email))).toBe(0);
  },
);

const ada = {
  name: "Ada",
  email: "ada@example.com",
  password: "test-password",
};

dbTest(
  "sign-up with email and password signs the new user in",
  async ({ db }) => {
    const { app } = await setupAccounts(db);

    const { status, me } = await signUpWithEmail(app, ada);

    expect(status).toBe(200);
    expect(me).toMatchObject({ user: { name: "Ada", avatar: null } });
  },
);

dbTest("sign-in with the right password signs the user in", async ({ db }) => {
  const { app } = await setupAccounts(db);
  await signUpWithEmail(app, ada);

  const { status, me } = await signInWithEmail(app, ada);

  expect(status).toBe(200);
  expect(me).toMatchObject({ user: { name: "Ada" } });
});

dbTest("sign-in with a wrong password is refused", async ({ db }) => {
  const { app } = await setupAccounts(db);
  await signUpWithEmail(app, ada);

  const { status, body, me } = await signInWithEmail(app, {
    ...ada,
    password: "wrong-password",
  });

  expect(status).toBe(401);
  expect(body).toMatchObject({
    code: AUTH_ERROR_CODES.INVALID_EMAIL_OR_PASSWORD,
  });
  expect(me).toEqual({ user: null });
});

dbTest(
  "sign-up with an email already used with Google is refused and adds no user",
  async ({ db }) => {
    const { app } = await setupAccounts(db);
    await signInWith(app, "google", {
      email: ada.email,
      name: "Ada",
      photo: "https://example.com/ada.png",
    });

    const { status, body } = await signUpWithEmail(app, ada);

    expect(status).toBe(422);
    expect(body).toMatchObject({
      code: AUTH_ERROR_CODES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL,
    });
    expect(await db.$count(users, eq(users.email, ada.email))).toBe(1);
  },
);

dbTest(
  "sign-in with Google to an email with a password is refused and links nothing",
  async ({ db }) => {
    const { app } = await setupAccounts(db);
    await signUpWithEmail(app, ada);

    const { location, me } = await signInWith(app, "google", {
      email: ada.email,
      name: "Ada",
      photo: "https://example.com/ada.png",
    });

    expect(location).toContain(
      `/auth/sign-in?error=${AUTH_ERROR_CODES.ACCOUNT_NOT_LINKED}`,
    );
    expect(me).toEqual({ user: null });
    expect(
      await db.select({ providerId: accounts.providerId }).from(accounts),
    ).toEqual([{ providerId: "credential" }]);
  },
);
