import type { Meta, StoryObj } from "@storybook/react-vite";
import { testCategories } from "#shared/testing/fixtures/categories.ts";
import { testListing } from "#shared/testing/fixtures/listings.ts";
import { stubFetch } from "#shared/testing/stories.tsx";
import { ListingPage } from "./ListingPage.tsx";

const meta = {
  component: ListingPage,
  parameters: { route: `/listings/${testListing.id}` },
  beforeEach: () =>
    stubFetch({
      [`/api/listings/${testListing.id}`]: { body: { listing: testListing } },
      "/api/categories": { body: { categories: testCategories } },
    }),
  play: async ({ canvas }) => {
    await canvas.findByTestId("listing");
  },
} satisfies Meta<typeof ListingPage>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile" } },
};
