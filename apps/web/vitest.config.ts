import { join } from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: "unit",
            include: ["src/**/*.test.{ts,tsx}"],
          },
        },
        {
          extends: true,
          plugins: [
            storybookTest({
              configDir: join(import.meta.dirname, ".storybook"),
            }),
          ],
          test: {
            name: "screenshots",
            // One shared browser in Docker: more parallel files time out
            maxWorkers: 3,
            testTimeout: 30_000,
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({
                connectOptions: {
                  wsEndpoint: "ws://127.0.0.1:3001/",
                  exposeNetwork: "<loopback>",
                },
              }),
              instances: [{ browser: "chromium" }],
              expect: {
                toMatchScreenshot: {
                  comparatorName: "pixelmatch",
                  // CI's software rendering flips 1–2 anti-aliased pixels on rounded corners from run to run
                  comparatorOptions: {
                    threshold: 0.005,
                    allowedMismatchedPixels: 2,
                  },
                  // The browser runs in Linux in the container, whatever the host is
                  resolveScreenshotPath: ({
                    root,
                    testFileDirectory,
                    testFileName,
                    arg,
                    browserName,
                    ext,
                  }) =>
                    join(
                      root,
                      testFileDirectory,
                      "__screenshots__",
                      testFileName,
                      `${arg}-${browserName}-linux${ext}`,
                    ),
                },
              },
            },
          },
        },
      ],
    },
  }),
);
