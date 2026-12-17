import type { Meta, StoryObj } from "@storybook/react-vite";
import en from "#pages/auth/locales/en.json" with { type: "json" };
import { AUTH_ERROR_CODES } from "@tnt/api-schemas/accounts";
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
  parameters: {
    route: `/auth/sign-in?error=${AUTH_ERROR_CODES.SIGN_IN_FAILED}`,
  },
  play: async ({ canvas }) => {
    await canvas.findByRole("alert");
  },
};

export const WrongPassword: Story = {
  beforeEach: () =>
    stubFetch({
      "/api/me": { body: { user: null } },
      "/api/auth/sign-in/email": {
        status: 401,
        body: { code: AUTH_ERROR_CODES.INVALID_EMAIL_OR_PASSWORD },
      },
    }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(
      await canvas.findByLabelText(en.fields.email),
      "ada@example.com",
    );
    await userEvent.type(canvas.getByLabelText(en.fields.password), "wrong");
    await userEvent.click(
      canvas.getByRole("button", { name: en.signIn.submit }),
    );
    await canvas.findByText(en.signIn.wrongPassword);
  },
};
