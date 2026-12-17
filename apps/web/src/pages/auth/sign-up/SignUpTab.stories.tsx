import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import en from "#pages/auth/locales/en.json" with { type: "json" };
import { AUTH_ERROR_CODES } from "@tnt/api-schemas/accounts";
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

export const EmailInUse: Story = {
  beforeEach: () =>
    stubFetch({
      "/api/me": { body: { user: null } },
      "/api/auth/sign-up/email": {
        status: 422,
        body: { code: AUTH_ERROR_CODES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL },
      },
    }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(await canvas.findByLabelText(en.signUp.name), "Ada");
    const email = canvas.getByLabelText(en.fields.email);
    await userEvent.type(email, "ada@example.com");
    await userEvent.type(
      canvas.getByLabelText(en.fields.password),
      "test-password",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: en.signUp.submit }),
    );
    await canvas.findByText(en.signUp.emailInUse);
    await expect(email).toHaveFocus();
  },
};
