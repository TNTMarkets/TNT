import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "./Button.tsx";

const meta = {
  component: Button,
  parameters: { layout: "centered" },
  args: { children: "Button", onClick: fn() },
  beforeEach: () => async () => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.unhover(document.body);
    }
  },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

const disabled: Story = {
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

const hover: Story = {
  play: async ({ canvas }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.hover(canvas.getByRole("button", { name: "Button" }));
    }
  },
};

const focus: Story = {
  decorators: [
    (Story) => (
      <div className="p-1">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.tab();
    } else {
      await userEvent.tab();
    }
    await expect(canvas.getByRole("button", { name: "Button" })).toHaveFocus();
  },
};

export const PrimaryM: Story = {
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
    button.blur();
  },
};

export const PrimaryMHover: Story = {
  ...hover,
  args: { variant: "primary", size: "m" },
};

export const PrimaryMFocus: Story = {
  ...focus,
  args: { variant: "primary", size: "m" },
};

export const PrimaryMDisabled: Story = {
  ...disabled,
  args: { disabled: true },
};

export const AriaDisabled: Story = {
  args: { "aria-disabled": true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).not.toBeDisabled();
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.tab();
      await expect(button).toHaveFocus();
      const background = getComputedStyle(button).backgroundColor;
      await userEvent.hover(button);
      await expect(button).toHaveStyle({ backgroundColor: background });
      await userEvent.unhover(button);
    }
    button.blur();
  },
};

export const PrimaryL: Story = {
  args: { variant: "primary", size: "l" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button.getBoundingClientRect().width).toBe(110);
    await expect(button.getBoundingClientRect().height).toBe(52);
  },
};

export const PrimaryLHover: Story = {
  ...hover,
  args: { variant: "primary", size: "l" },
};

export const PrimaryLFocus: Story = {
  ...focus,
  args: { variant: "primary", size: "l" },
};

export const PrimaryLDisabled: Story = {
  ...disabled,
  args: { variant: "primary", size: "l", disabled: true },
};

export const SecondaryM: Story = {
  args: { variant: "secondary", size: "m" },
};

export const SecondaryMHover: Story = {
  ...hover,
  args: { variant: "secondary", size: "m" },
};

export const SecondaryMFocus: Story = {
  ...focus,
  args: { variant: "secondary", size: "m" },
};

export const SecondaryMDisabled: Story = {
  ...disabled,
  args: { variant: "secondary", size: "m", disabled: true },
};

export const SecondaryL: Story = {
  args: { variant: "secondary", size: "l" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button.getBoundingClientRect().width).toBe(110);
    await expect(button.getBoundingClientRect().height).toBe(52);
  },
};

export const SecondaryLHover: Story = {
  ...hover,
  args: { variant: "secondary", size: "l" },
};

export const SecondaryLFocus: Story = {
  ...focus,
  args: { variant: "secondary", size: "l" },
};

export const SecondaryLDisabled: Story = {
  ...disabled,
  args: { variant: "secondary", size: "l", disabled: true },
};

export const AccentM: Story = {
  args: { variant: "accent", size: "m" },
};

export const AccentMHover: Story = {
  ...hover,
  args: { variant: "accent", size: "m" },
};

export const AccentMFocus: Story = {
  ...focus,
  args: { variant: "accent", size: "m" },
};

export const AccentMDisabled: Story = {
  ...disabled,
  args: { variant: "accent", size: "m", disabled: true },
};

export const AccentL: Story = {
  args: { variant: "accent", size: "l" },
};

export const AccentLHover: Story = {
  ...hover,
  args: { variant: "accent", size: "l" },
};

export const AccentLFocus: Story = {
  ...focus,
  args: { variant: "accent", size: "l" },
};

export const AccentLDisabled: Story = {
  ...disabled,
  args: { variant: "accent", size: "l", disabled: true },
};

export const SoftM: Story = {
  args: { variant: "soft", size: "m" },
};

export const SoftMHover: Story = {
  ...hover,
  args: { variant: "soft", size: "m" },
};

export const SoftMFocus: Story = {
  ...focus,
  args: { variant: "soft", size: "m" },
};

export const SoftMDisabled: Story = {
  ...disabled,
  args: { variant: "soft", size: "m", disabled: true },
};

export const SoftL: Story = {
  args: { variant: "soft", size: "l" },
};

export const SoftLHover: Story = {
  ...hover,
  args: { variant: "soft", size: "l" },
};

export const SoftLFocus: Story = {
  ...focus,
  args: { variant: "soft", size: "l" },
};

export const SoftLDisabled: Story = {
  ...disabled,
  args: { variant: "soft", size: "l", disabled: true },
};

export const Submit: Story = {
  args: { type: "submit" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Button" }),
    ).toHaveAttribute("type", "submit");
  },
};
