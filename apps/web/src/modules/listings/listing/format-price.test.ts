import { expect, test } from "vitest";
import { formatPrice } from "./format-price.ts";

test("formatPrice shows euros, with cents only when there are some", () => {
  expect(formatPrice(12000, "en")).toBe("€120");
  expect(formatPrice(1999, "en")).toBe("€19.99");
});
