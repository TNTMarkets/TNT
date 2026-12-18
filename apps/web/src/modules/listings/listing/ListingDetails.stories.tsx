import type { Meta, StoryObj } from "@storybook/react-vite";
import categoriesEn from "#modules/listings/categories/locales/en.json" with { type: "json" };
import { testCategories } from "#shared/testing/fixtures/categories.ts";
import { testListing } from "#shared/testing/fixtures/listings.ts";
import { stubFetch } from "#shared/testing/stories.tsx";
import { ListingDetails } from "./ListingDetails.tsx";

// Links need the router, so the story opens the app at the listing's address
const meta = {
  component: ListingDetails,
  args: { listing: testListing, categoryName: categoriesEn.names.books },
  parameters: { route: `/listings/${testListing.id}` },
  beforeEach: () =>
    stubFetch({
      [`/api/listings/${testListing.id}`]: { body: { listing: testListing } },
      "/api/categories": { body: { categories: testCategories } },
    }),
  play: async ({ canvas }) => {
    await canvas.findByRole("heading", { level: 1, name: testListing.title });
    await canvas.findByText(categoriesEn.names.books, { selector: "p" });
  },
} satisfies Meta<typeof ListingDetails>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutCategory: Story = {
  beforeEach: () =>
    stubFetch({
      [`/api/listings/${testListing.id}`]: { body: { listing: testListing } },
      "/api/categories": { body: { categories: [] } },
    }),
  play: async ({ canvas }) => {
    await canvas.findByRole("heading", { level: 1, name: testListing.title });
  },
};
