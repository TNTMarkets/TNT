import { expect, test } from "vitest";
import { storageConfigFromEnv } from "./config.ts";

const keys = { STORAGE_ACCESS_KEY: "access", STORAGE_SECRET_KEY: "secret" };

test("host defaults to localhost and port to 7070", () => {
  expect(storageConfigFromEnv(keys)).toEqual({
    endpoint: "http://localhost:7070",
    accessKey: "access",
    secretKey: "secret",
  });
});

test("reads host and port from env", () => {
  expect(
    storageConfigFromEnv({
      ...keys,
      STORAGE_HOST: "storage",
      STORAGE_PORT: "9000",
    }).endpoint,
  ).toBe("http://storage:9000");
});

test("names the missing keys and how to fix it", () => {
  const missing = () => storageConfigFromEnv({});

  expect(missing).toThrow("STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY");
  expect(missing).toThrow("run scripts/setup.sh");
});
