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

test("names the missing keys and how to fix it", () => {
  const missing = () => storageConfigFromEnv({});

  expect(missing).toThrow("STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY");
  expect(missing).toThrow("run scripts/setup.sh");
});
