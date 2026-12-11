import { globSync, readFileSync } from "node:fs";
import { basename, dirname, join, posix } from "node:path";
import type { StoryIndex } from "storybook/internal/types";

const [indexPath] = process.argv.slice(2);
if (!indexPath) {
  throw new Error("Usage: check-screenshots <Storybook index.json>");
}

const index = JSON.parse(readFileSync(indexPath, "utf8")) as StoryIndex;
const expected = new Set(
  Object.values(index.entries)
    .filter(
      (entry) =>
        entry.type === "story" && !entry.tags?.includes("skip-screenshot"),
    )
    .map((entry) => {
      // Vitest doesn't export its filename sanitizer
      const name = posix
        .relative("/", posix.join("/", `${entry.name} 1`.replaceAll("\\", "/")))
        .split("/")
        .map((part) =>
          part
            .replace(/\s+/g, "-")
            .replace(/[^\w-]+/g, "")
            .replace(/-{2,}/g, "-"),
        )
        .join("/");
      return join(
        dirname(entry.importPath),
        "__screenshots__",
        basename(entry.importPath),
        `${name}-chromium-linux.png`,
      );
    }),
);
const orphans = globSync("src/**/__screenshots__/**/*.png")
  .filter((file) => !expected.has(file))
  .sort();

if (orphans.length > 0) {
  console.error(
    `PNGs with no screenshot story:\n${orphans.join("\n")}\nRemove obsolete PNGs or restore their stories.`,
  );
  process.exitCode = 1;
} else {
  console.log("Screenshot baselines are fine.");
}
