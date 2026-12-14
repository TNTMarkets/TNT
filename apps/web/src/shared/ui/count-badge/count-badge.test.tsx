import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { CountBadge } from "./CountBadge.tsx";

test("shows a zero count", () => {
  expect(renderToStaticMarkup(<CountBadge count={0} />)).toContain(">0</span>");
});
