import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { TextField } from "./TextField.tsx";

const helperText = "We never show your email";

const meta = {
  component: TextField,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="w-94 max-w-full p-2">
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Email",
    type: "email",
    placeholder: "you@example.com",
    onChange: fn(),
  },
  beforeEach: () => async () => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.unhover(document.body);
    }
  },
} satisfies Meta<typeof TextField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("textbox", { name: args.label });
    await expect(input).toBeEnabled();
    await userEvent.click(canvas.getByText(args.label));
    await expect(input).toHaveFocus();
    await userEvent.type(input, "buyer@example.com");
    await expect(input).toHaveValue("buyer@example.com");
    await expect(args.onChange).toHaveBeenCalled();
    await userEvent.clear(input);
    input.blur();
  },
};

export const Filled: Story = {
  args: { defaultValue: "you@example.com" },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile" } },
};

export const Hover: Story = {
  play: async ({ canvas, args }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.hover(canvas.getByRole("textbox", { name: args.label }));
    }
  },
};

export const Focus: Story = {
  args: { defaultValue: "you@example.com" },
  play: async ({ canvas, args }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.tab();
      await userEvent.keyboard("{End}");
      await expect(
        canvas.getByRole("textbox", { name: args.label }),
      ).toHaveFocus();
    }
  },
};

export const Error: Story = {
  args: {
    error: "Enter a valid email address",
    defaultValue: "you@example.com",
  },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("textbox", { name: args.label });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(args.error);
  },
};

export const ErrorFocus: Story = {
  ...Focus,
  args: { ...Focus.args, error: "Enter a valid email address" },
};

export const Helper: Story = {
  args: { helper: helperText },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("textbox", { name: args.label }),
    ).toHaveAccessibleDescription(args.helper);
  },
};

export const ErrorWithHelper: Story = {
  args: { ...Error.args, helper: helperText },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("textbox", { name: args.label }),
    ).toHaveAccessibleDescription(args.error);
    await expect(canvas.queryByText(helperText)).not.toBeInTheDocument();
  },
};

export const Descriptions: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <p id="privacy-note">Private information</p>
      <TextField
        {...args}
        id="seller-email"
        label="Seller email"
        aria-describedby="privacy-note"
        helper="Seller note"
      />
      <TextField {...args} label="Buyer email" helper="Buyer note" />
    </div>
  ),
  play: async ({ canvas }) => {
    const seller = canvas.getByRole("textbox", { name: "Seller email" });
    await expect(seller).toHaveAttribute("id", "seller-email");
    await expect(seller).toHaveAccessibleDescription(
      "Private information Seller note",
    );
    await expect(
      canvas.getByRole("textbox", { name: "Buyer email" }),
    ).toHaveAccessibleDescription("Buyer note");
  },
};

export const WideContainer: Story = {
  render: (args) => (
    <div style={{ width: 440 }}>
      <TextField {...args} />
    </div>
  ),
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("textbox", { name: args.label }).getBoundingClientRect()
        .width,
    ).toBe(440);
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "you@example.com" },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("textbox", { name: args.label }),
    ).toBeDisabled();
  },
};
