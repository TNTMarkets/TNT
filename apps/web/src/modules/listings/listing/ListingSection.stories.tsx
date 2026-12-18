import type { Meta, StoryObj } from "@storybook/react-vite";
import { testListing } from "#shared/testing/fixtures/listings.ts";
import { stubFetch } from "#shared/testing/stories.tsx";
import { ListingSection } from "./ListingSection.tsx";

const listingPath = `/api/listings/${testListing.id}`;

// The not-found link needs the router, so the story opens the app at the listing's address
const meta = {
  component: ListingSection,
  args: { id: testListing.id },
  parameters: { route: `/listings/${testListing.id}` },
} satisfies Meta<typeof ListingSection>;
export default meta;

type Story = StoryObj<typeof meta>;

export const NotFound: Story = {
  beforeEach: () =>
    stubFetch({
      [listingPath]: {
        status: 404,
        body: { error: { code: "listing_not_found" } },
      },
    }),
  play: async ({ canvas }) => {
    await canvas.findByTestId("listing-not-found");
  },
};

export const Failed: Story = {
  beforeEach: () =>
    stubFetch({
      [listingPath]: { status: 500, body: { error: { code: "internal" } } },
    }),
  play: async ({ canvas }) => {
    await canvas.findByRole("alert");
  },
};
