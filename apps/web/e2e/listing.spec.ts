import en from "#modules/listings/listing/locales/en.json" with { type: "json" };
import { expect, test } from "./test.ts";

test.use({ expectedConsole: [/status of 404/] });

test("an unknown listing shows the listing not-found state", async ({
  page,
}) => {
  await page.goto("/listings/01900000-0000-7000-8000-000000000000");

  const notFound = page.getByTestId("listing-not-found");
  await expect(notFound).toBeVisible();
  await expect(notFound.getByRole("heading", { level: 1 })).toHaveText(
    en.notFound.title,
  );
});
