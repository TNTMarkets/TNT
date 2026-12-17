import { execFileSync } from "node:child_process";
import { GenericContainer, Wait } from "testcontainers";
import type { TestProject } from "vitest/node";
import type { StorageConfig } from "#platform/storage/config.ts";

declare module "vitest" {
  export interface ProvidedContext {
    storageConfig: StorageConfig;
  }
}

const accessKey = "test-access-key";
const secretKey = "test-secret-key";
const port = 7070;

export default async function setup(project: TestProject) {
  // Same Versity image as the app
  const image = execFileSync(
    "docker",
    ["compose", "config", "--images", "storage"],
    { encoding: "utf8" },
  ).trim();

  const container = await new GenericContainer(image)
    .withEnvironment({
      ROOT_ACCESS_KEY: accessKey,
      ROOT_SECRET_KEY: secretKey,
      VGW_HEALTH: "/health",
      VGW_BACKEND: "posix",
      VGW_BACKEND_ARG: "/tmp",
    })
    .withExposedPorts(port)
    .withWaitStrategy(Wait.forHttp("/health", port))
    .start();

  project.provide("storageConfig", {
    endpoint: `http://${container.getHost()}:${String(container.getMappedPort(port))}`,
    accessKey,
    secretKey,
  });

  return async () => {
    await container.stop();
  };
}
