import type { RequestListener } from "node:http";
import { eq } from "drizzle-orm";
import { expect, inject, vi } from "vitest";
import { z } from "zod";
import { users } from "#modules/accounts/schema.ts";
import type { Db } from "#platform/db/db.ts";
import { createStorage } from "#platform/storage/storage.ts";
import { setupAccounts } from "#test/accounts.ts";
import { dbTest } from "#test/db.ts";
import { request } from "#test/http.ts";
import { testImage } from "#test/images.ts";
import { insertTestUser } from "#test/users.ts";

const avatarSchema = z.object({ avatar: z.string() });

async function signIn(
  db: Db,
  createSession: (
    userId: string,
  ) => Promise<{ headers: Record<string, string> }>,
) {
  const user = await insertTestUser(db);
  const { headers } = await createSession(user.id);
  return { user, headers };
}

function upload(
  app: RequestListener,
  headers: Record<string, string>,
  body: Uint8Array<ArrayBuffer>,
) {
  return request(app, {
    method: "PUT",
    path: "/api/me/avatar",
    rawBody: body,
    headers: { ...headers, "content-type": "text/plain" },
  });
}

async function avatarOf(db: Db, userId: string) {
  const [row] = await db
    .select({ avatarId: users.avatarId, image: users.image })
    .from(users)
    .where(eq(users.id, userId));
  return row;
}

dbTest(
  "uploads an image sent as text/plain: the format comes from the bytes",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const { headers } = await signIn(db, createSession);

    const uploaded = await upload(app, headers, await testImage());

    expect(uploaded.status).toBe(200);
    const { avatar } = avatarSchema.parse(uploaded.body);
    expect(avatar).toMatch(/^\/api\/images\/avatars\/[0-9a-f-]{36}\/orig$/);
    expect((await request(app, { path: avatar })).status).toBe(200);
  },
);

dbTest("a new upload replaces the old one", async ({ db }) => {
  const { app, createSession } = await setupAccounts(db);
  const { headers } = await signIn(db, createSession);
  const first = avatarSchema.parse(
    (await upload(app, headers, await testImage())).body,
  ).avatar;

  const second = avatarSchema.parse(
    (await upload(app, headers, await testImage())).body,
  ).avatar;

  expect(second).not.toBe(first);
  expect((await request(app, { path: first })).status).toBe(404);
  expect((await request(app, { path: second })).status).toBe(200);
});

dbTest("a body over 10 MiB is 413", async ({ db }) => {
  const { app, createSession } = await setupAccounts(db);
  const { headers } = await signIn(db, createSession);

  expect(
    await upload(app, headers, new Uint8Array(10 * 1024 * 1024 + 1)),
  ).toEqual({ status: 413, body: { error: { code: "payload_too_large" } } });
});

dbTest.for(["PUT", "DELETE"] as const)(
  "%s needs a signed-in user",
  async (method, { db }) => {
    const { app } = await setupAccounts(db);

    expect(
      await request(app, {
        method,
        path: "/api/me/avatar",
        ...(method === "PUT"
          ? {
              rawBody: await testImage(),
              headers: { "content-type": "image/jpeg" },
            }
          : {}),
      }),
    ).toEqual({ status: 401, body: { error: { code: "unauthorized" } } });
  },
);

dbTest(
  "deleting leaves no picture at all, Google's included, and can be repeated",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const { user, headers } = await signIn(db, createSession);
    await db
      .update(users)
      .set({ image: "https://example.com/google.png" })
      .where(eq(users.id, user.id));
    const { avatar } = avatarSchema.parse(
      (await upload(app, headers, await testImage())).body,
    );

    const deleted = await request(app, {
      method: "DELETE",
      path: "/api/me/avatar",
      headers,
    });
    const again = await request(app, {
      method: "DELETE",
      path: "/api/me/avatar",
      headers,
    });

    expect([deleted.status, again.status]).toEqual([204, 204]);
    expect((await request(app, { path: avatar })).status).toBe(404);
    expect(await avatarOf(db, user.id)).toEqual({
      avatarId: null,
      image: null,
    });
  },
);

dbTest(
  "when storage fails, the upload is 500 and the old avatar stays",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const { user, headers } = await signIn(db, createSession);
    const { avatar } = avatarSchema.parse(
      (await upload(app, headers, await testImage())).body,
    );
    const before = await avatarOf(db, user.id);
    const storage = createStorage(inject("storageConfig"));
    const broken = await setupAccounts(db, {
      storage: {
        ...storage,
        put: () => Promise.reject(new Error("storage is down")),
      },
    });

    const failed = await upload(broken.app, headers, await testImage());

    expect(failed).toEqual({
      status: 500,
      body: { error: { code: "internal" } },
    });
    expect(await avatarOf(db, user.id)).toEqual(before);
    expect((await request(app, { path: avatar })).status).toBe(200);
  },
);

dbTest(
  "an old file that won't delete is logged, and the upload still succeeds",
  async ({ db }) => {
    const logError = vi.fn();
    const failure = new Error("delete failed");
    const storage = createStorage(inject("storageConfig"));
    const { app, createSession } = await setupAccounts(db, {
      logError,
      storage: { ...storage, deletePrefix: () => Promise.reject(failure) },
    });
    const { headers } = await signIn(db, createSession);
    await upload(app, headers, await testImage());

    const second = await upload(app, headers, await testImage());

    expect(second.status).toBe(200);
    expect(logError).toHaveBeenCalledWith(failure);
  },
);

dbTest(
  "/me shows the uploaded avatar, not the Google picture",
  async ({ db }) => {
    const { app, createSession } = await setupAccounts(db);
    const { user, headers } = await signIn(db, createSession);
    await db
      .update(users)
      .set({ image: "https://example.com/google.png" })
      .where(eq(users.id, user.id));
    const { avatar } = avatarSchema.parse(
      (await upload(app, headers, await testImage())).body,
    );

    expect(await request(app, { path: "/api/me", headers })).toMatchObject({
      status: 200,
      body: { user: { avatar } },
    });
  },
);
