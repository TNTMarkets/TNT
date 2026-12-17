import type { Meta, StoryObj } from "@storybook/react-vite";
import en from "#pages/auth/locales/en.json" with { type: "json" };
import { stubFetch } from "#shared/testing/stories.tsx";
import { SignInTab } from "./SignInTab.tsx";

const meta = {
  component: SignInTab,
  parameters: { route: "/auth/sign-in" },
  beforeEach: () => stubFetch({ "/api/me": { body: { user: null } } }),
  play: async ({ canvas }) => {
    await canvas.findByRole("button", { name: en.providers.with42 });
  },
} satisfies Meta<typeof SignInTab>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Failed: Story = {
  parameters: { route: "/auth/sign-in?error=sign_in_failed" },
  play: async ({ canvas }) => {
    await canvas.findByRole("alert");
  },
};
