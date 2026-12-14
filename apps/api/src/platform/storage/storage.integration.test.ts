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

test("deletePrefix removes every file under the prefix and nothing else", async () => {
  const base = `test/${crypto.randomUUID()}`;
  const keys = [`${base}/a/orig`, `${base}/a/s100`, `${base}/b/orig`];
  await Promise.all(keys.map((key) => storage.put(key, bytes)));

  await storage.deletePrefix(`${base}/a/`);
  await storage.deletePrefix(`${base}/a/`);

  expect(await Promise.all(keys.map((key) => storage.get(key)))).toEqual([
    null,
    null,
    bytes,
  ]);
});
