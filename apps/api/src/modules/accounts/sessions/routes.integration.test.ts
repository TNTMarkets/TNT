import { expect } from "vitest";
import { setupAccounts } from "#test/accounts.ts";
import { dbTest } from "#test/db.ts";
import { request, requestWithHeaders } from "#test/http.ts";
import { insertTestUser } from "#test/users.ts";

const CHROME_ON_MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SAFARI_ON_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

dbTest("GET /api/sessions needs a signed-in user", async ({ db }) => {
  const { app } = await setupAccounts(db);

  expect(await request(app, { path: "/api/sessions" })).toEqual({
    status: 401,
    body: { error: { code: "unauthorized" } },
  });
});

dbTest(
  "GET /api/sessions lists the user's live sessions, this device first, then by last activity",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const user = await insertTestUser(db);
    const otherUser = await insertTestUser(db);
    const minuteAgo = new Date(Date.now() - 60 * 1000);
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const laptop = await createSession(user.id, {
      userAgent: CHROME_ON_MAC,
      updatedAt: minuteAgo,
    });
    const phone = await createSession(user.id, {
      userAgent: SAFARI_ON_IPHONE,
      updatedAt: hourAgo,
    });
    const unknown = await createSession(user.id, { updatedAt: dayAgo });
    await createSession(user.id, { expiresAt: hourAgo });
    await createSession(otherUser.id);

    expect(
      await request(app, { path: "/api/sessions", headers: laptop.headers }),
    ).toEqual({
      status: 200,
      body: {
        sessions: [
          {
            id: laptop.id,
            browser: "Chrome",
            os: "macOS",
            deviceType: "desktop",
            lastActiveAt: minuteAgo.toISOString(),
            current: true,
          },
          {
            id: phone.id,
            browser: "Safari",
            os: "iOS",
            deviceType: "mobile",
            lastActiveAt: hourAgo.toISOString(),
            current: false,
          },
          {
            id: unknown.id,
            browser: null,
            os: null,
            deviceType: null,
            lastActiveAt: dayAgo.toISOString(),
            current: false,
          },
        ],
      },
    });
  },
);

dbTest(
  "DELETE /api/sessions logs the user out everywhere, this device included",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const user = await insertTestUser(db);
    const otherUser = await insertTestUser(db);
    const inSixDays = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000);
    const laptop = await createSession(user.id, { expiresAt: inSixDays });
    const phone = await createSession(user.id);
    const otherUserSession = await createSession(otherUser.id);

    const res = await requestWithHeaders(app, {
      method: "DELETE",
      path: "/api/sessions",
      headers: laptop.headers,
    });

    expect(res.status).toBe(204);
    const tokenCookies = res.headers
      .getSetCookie()
      .filter((cookie) => cookie.startsWith("better-auth.session_token="));
    expect(tokenCookies).toHaveLength(1);
    expect(tokenCookies[0]).toMatch(/^better-auth\.session_token=;/);
    for (const device of [laptop, phone]) {
      expect(
        await request(app, { path: "/api/me", headers: device.headers }),
      ).toEqual({ status: 200, body: { user: null } });
    }
    expect(
      await request(app, {
        path: "/api/me",
        headers: otherUserSession.headers,
      }),
    ).toMatchObject({ status: 200, body: { user: { id: otherUser.id } } });
  },
);
