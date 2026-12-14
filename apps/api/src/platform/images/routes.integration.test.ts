import { beforeAll, expect, inject, test, vi } from "vitest";
import { createApp } from "#app/create-app.ts";
import { createDb } from "#platform/db/db.ts";
import { createStorage } from "#platform/storage/storage.ts";
import { requestWithHeaders } from "#test/http.ts";
import { testImage } from "#test/images.ts";
import { deleteImage, imageUrl, saveImage } from "./images.ts";
import type { ImageNamespace } from "./namespace.ts";
import { imageRoutes } from "./routes.ts";

// postgres.js connects on the first query; these tests never query
const db = createDb({
  host: "localhost",
  port: 1,
  user: "unused",
  password: "unused",
  database: "unused",
});
const namespace: ImageNamespace = {
  name: "test-images",
  maxBytes: 1_000_000,
  sizes: ["orig"],
};
const storage = createStorage(inject("storageConfig"));
const app = createApp({
  db,
  modules: [{ router: imageRoutes({ storage, namespaces: [namespace] }) }],
});

beforeAll(async () => {
  await storage.ensureBucket();
});

test("serves a saved image as WebP, cached for good", async () => {
  const id = await saveImage(storage, namespace, await testImage());

  const { status, headers, body } = await requestWithHeaders(app, {
    path: imageUrl(namespace, id),
  });

  expect(status).toBe(200);
  expect(Object.fromEntries(headers)).toMatchObject({
    "content-type": "image/webp",
    "cache-control": "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff",
  });
  expect(body).toMatch(/^RIFF/);
  expect(body).toContain("WEBP");
});

test("a deleted image is 404", async () => {
  const id = await saveImage(storage, namespace, await testImage());

  await deleteImage(storage, namespace, id);

  expect(
    await requestWithHeaders(app, { path: imageUrl(namespace, id) }),
  ).toMatchObject({ status: 404, body: { error: { code: "not_found" } } });
});

test.for([
  {
    name: "an unknown namespace",
    path: (id: string) => `/api/images/nope/${id}/orig`,
  },
  {
    name: "an id that isn't a uuid",
    path: () => "/api/images/test-images/..%2Fx/orig",
  },
  {
    name: "a size the namespace doesn't have",
    path: (id: string) => `/api/images/test-images/${id}/s100`,
  },
])("$name is 404, not cached, and storage isn't asked", async ({ path }) => {
  const id = await saveImage(storage, namespace, await testImage());
  const get = vi.spyOn(storage, "get");

  const { status, headers, body } = await requestWithHeaders(app, {
    path: path(id),
  });

  expect({ status, body }).toEqual({
    status: 404,
    body: { error: { code: "not_found" } },
  });
  expect(headers.get("cache-control") ?? "").not.toContain("immutable");
  expect(get).not.toHaveBeenCalled();
});
