import type { BetterAuthPlugin } from "better-auth";
import { expect } from "vitest";
import { z } from "zod";
import { dbTest } from "#test/db.ts";
import { request, requestWithHeaders } from "#test/http.ts";
import { insertTestUser } from "#test/users.ts";
import { setupAccounts, testAuthConfig as config } from "#test/accounts.ts";
import { sessions, users } from "./schema.ts";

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
    body: { user: { id: user.id, name: "Ada", image: null } },
  });
});

dbTest(
  "a day-old session is extended and the browser gets the new cookie",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const [user] = await db
      .insert(users)
      .values({ name: "Ada", email: "ada@student.42.fr" })
      .returning();
    if (!user) throw new Error("user not inserted");
    const inOneDay = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const { headers } = await createSession(user.id, { expiresAt: inOneDay });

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
    const deleteBeforeRefresh: BetterAuthPlugin = {
      id: "delete-before-refresh",
      init: () => ({
        options: {
          databaseHooks: {
            session: {
              update: {
                before: async () => {
                  await db.delete(sessions);
                },
              },
            },
          },
        },
      }),
    };
    const { app, createSession } = await setupAccounts(db, {
      plugins: [deleteBeforeRefresh],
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

dbTest(
  "sign-in with 42 sends the user to 42 with our app and callback",
  async ({ db }) => {
    const { app } = await setupAccounts(db);

    const { status, body } = await request(app, {
      method: "POST",
      path: "/api/auth/sign-in/social",
      body: { provider: "42" },
      headers: { origin: config.baseURL },
    });

    expect(status).toBe(200);
    const url = new URL(z.object({ url: z.string() }).parse(body).url);
    expect(`${url.origin}${url.pathname}`).toBe(
      "https://api.intra.42.fr/oauth/authorize",
    );
    expect(url.searchParams.get("client_id")).toBe("test-client-id");
    expect(url.searchParams.get("redirect_uri")).toBe(
      "http://localhost:3000/api/auth/callback/42",
    );
  },
);
