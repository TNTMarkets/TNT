import type { Meta, StoryObj } from "@storybook/react-vite";
import en from "#pages/auth/locales/en.json" with { type: "json" };
import { stubFetch } from "#shared/testing/stories.tsx";
import { SignUpTab } from "./SignUpTab.tsx";

const meta = {
  component: SignUpTab,
  parameters: { route: "/auth/sign-up" },
  beforeEach: () => stubFetch({ "/api/me": { body: { user: null } } }),
  play: async ({ canvas }) => {
    await canvas.findByRole("button", { name: en.signUp.submit });
  },
} satisfies Meta<typeof SignUpTab>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
