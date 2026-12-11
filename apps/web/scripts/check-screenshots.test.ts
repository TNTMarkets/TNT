import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, onTestFinished, test } from "vitest";

const script = fileURLToPath(
  new URL("./check-screenshots.ts", import.meta.url),
);
const story = {
  type: "story",
  id: "button--primary",
  name: "Primary M",
  title: "Button",
  importPath: "./src/ui/button/Button.stories.tsx",
  tags: ["dev", "test"],
};
const baseline =
  "src/ui/button/__screenshots__/Button.stories.tsx/Primary-M-1-chromium-linux.png";

function check(entries: (typeof story)[], files: string[]) {
  const cwd = mkdtempSync(join(tmpdir(), "tnt-screenshots-"));
  onTestFinished(() => {
    rmSync(cwd, { recursive: true, force: true });
  });
  writeFileSync(
    join(cwd, "index.json"),
    JSON.stringify({
      v: 5,
      entries: Object.fromEntries(entries.map((entry) => [entry.id, entry])),
    }),
  );
  for (const file of files) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), "");
  }
  return spawnSync(process.execPath, [script, "index.json"], {
    cwd,
    encoding: "utf8",
  });
}

test("accepts a baseline for an indexed story", () => {
  expect(check([story], [baseline]).status).toBe(0);
});

test("rejects a baseline after its story is removed", () => {
  const result = check([], [baseline]);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(baseline);
});

test("rejects a baseline after its story is renamed", () => {
  const result = check([{ ...story, name: "Secondary M" }], [baseline]);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(baseline);
});

test("rejects baselines left by a removed stories file", () => {
  const removed =
    "src/ui/removed/__screenshots__/Removed.stories.tsx/Primary-M-1-chromium-linux.png";
  const result = check([story], [baseline, removed]);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(removed);
  expect(result.stderr).not.toContain(baseline);
});

test("accepts the screenshot name generated from a custom story name", () => {
  const custom =
    "src/ui/button/__screenshots__/Button.stories.tsx/Focus-visible-1-chromium-linux.png";
  expect(check([{ ...story, name: "Focus: visible!" }], [custom]).status).toBe(
    0,
  );
});

test.each(["Focus/Visible", "Focus\\Visible"])(
  "accepts Vitest's nested screenshot path for %s",
  (name) => {
    const nested =
      "src/ui/button/__screenshots__/Button.stories.tsx/Focus/Visible-1-chromium-linux.png";
    expect(check([{ ...story, name }], [nested]).status).toBe(0);
  },
);

test("rejects a flattened baseline for a backslash story name", () => {
  const flattened =
    "src/ui/button/__screenshots__/Button.stories.tsx/FocusVisible-1-chromium-linux.png";
  const result = check([{ ...story, name: "Focus\\Visible" }], [flattened]);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(flattened);
});

test("rejects a baseline when its story skips screenshots", () => {
  const result = check(
    [{ ...story, tags: ["dev", "test", "skip-screenshot"] }],
    [baseline],
  );
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(baseline);
});

test("docs entries do not keep an orphan baseline valid", () => {
  const result = check([{ ...story, type: "docs" }], [baseline]);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(baseline);
});
