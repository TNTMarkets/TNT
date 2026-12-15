import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { TextField } from "./TextField.tsx";

const meta = {
  component: TextField,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="p-2">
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
  args: { "aria-invalid": true, defaultValue: "you@example.com" },
};

export const ErrorFocus: Story = {
  ...Focus,
  args: { ...Focus.args, "aria-invalid": true },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "you@example.com" },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("textbox", { name: args.label }),
    ).toBeDisabled();
  },
};
