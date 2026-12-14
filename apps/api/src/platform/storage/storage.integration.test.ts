import { beforeAll, expect, inject, test } from "vitest";
import { createStorage } from "./storage.ts";

const storage = createStorage(inject("storageConfig"));
const bytes = new Uint8Array([1, 2, 3]);

beforeAll(async () => {
  await storage.ensureBucket();
});

test("returns the bytes it stored", async () => {
  const key = `test/${crypto.randomUUID()}`;

  await storage.put(key, bytes);

  expect(await storage.get(key)).toEqual(bytes);
});

test("forgets a deleted file; deleting a missing one is fine", async () => {
  const key = `test/${crypto.randomUUID()}`;
  await storage.put(key, bytes);
  expect(await storage.get(key)).toEqual(bytes);

  await storage.delete(key);
  await storage.delete(key);

  expect(await storage.get(key)).toBeNull();
});

test("ensureBucket can run again", async () => {
  await expect(storage.ensureBucket()).resolves.toBeUndefined();
});
