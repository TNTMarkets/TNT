import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import {
  ButtonAccentL,
  ButtonAccentM,
  ButtonPrimaryL,
  ButtonPrimaryM,
  ButtonSecondaryL,
  ButtonSecondaryM,
  ButtonSoftL,
  ButtonSoftM,
} from "./Button.tsx";

const meta = {
  component: ButtonPrimaryM,
  parameters: { layout: "centered" },
  args: { children: "Button", onClick: fn() },
  beforeEach: () => async () => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.unhover(document.body);
    }
  },
} satisfies Meta<typeof ButtonPrimaryM>;
export default meta;

type Story = StoryObj<typeof meta>;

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

export const PrimaryL: Story = {
  render: (args) => <ButtonPrimaryL {...args} />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button.getBoundingClientRect().width).toBe(110);
    await expect(button.getBoundingClientRect().height).toBe(52);
  },
};

export const PrimaryLDisabled: Story = {
  render: (args) => <ButtonPrimaryL {...args} />,
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const SecondaryM: Story = {
  render: (args) => <ButtonSecondaryM {...args} />,
};

export const SecondaryMDisabled: Story = {
  render: (args) => <ButtonSecondaryM {...args} />,
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const SecondaryL: Story = {
  render: (args) => <ButtonSecondaryL {...args} />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button.getBoundingClientRect().width).toBe(110);
    await expect(button.getBoundingClientRect().height).toBe(52);
  },
};

export const SecondaryLDisabled: Story = {
  render: (args) => <ButtonSecondaryL {...args} />,
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const AccentM: Story = {
  render: (args) => <ButtonAccentM {...args} />,
};

export const AccentMHover: Story = {
  ...hover,
  render: (args) => <ButtonAccentM {...args} />,
};

export const AccentMDisabled: Story = {
  render: (args) => <ButtonAccentM {...args} />,
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const AccentL: Story = {
  render: (args) => <ButtonAccentL {...args} />,
};

export const AccentLHover: Story = {
  ...hover,
  render: (args) => <ButtonAccentL {...args} />,
};

export const AccentLDisabled: Story = {
  render: (args) => <ButtonAccentL {...args} />,
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const SoftM: Story = {
  render: (args) => <ButtonSoftM {...args} />,
};

export const SoftMDisabled: Story = {
  render: (args) => <ButtonSoftM {...args} />,
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const SoftL: Story = {
  render: (args) => <ButtonSoftL {...args} />,
};

export const SoftLDisabled: Story = {
  render: (args) => <ButtonSoftL {...args} />,
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Submit: Story = {
  args: { type: "submit" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Button" }),
    ).toHaveAttribute("type", "submit");
  },
};

export const PrimaryMFocus: Story = {
  ...focus,
  render: (args) => <ButtonPrimaryM {...args} />,
};

export const PrimaryLFocus: Story = {
  ...focus,
  render: (args) => <ButtonPrimaryL {...args} />,
};

export const SecondaryMFocus: Story = {
  ...focus,
  render: (args) => <ButtonSecondaryM {...args} />,
};

export const SecondaryLFocus: Story = {
  ...focus,
  render: (args) => <ButtonSecondaryL {...args} />,
};

export const AccentMFocus: Story = {
  ...focus,
  render: (args) => <ButtonAccentM {...args} />,
};

export const AccentLFocus: Story = {
  ...focus,
  render: (args) => <ButtonAccentL {...args} />,
};

export const SoftMFocus: Story = {
  ...focus,
  render: (args) => <ButtonSoftM {...args} />,
};

export const SoftLFocus: Story = {
  ...focus,
  render: (args) => <ButtonSoftL {...args} />,
};

export const PrimaryMHover: Story = {
  ...hover,
  render: (args) => <ButtonPrimaryM {...args} />,
};

export const PrimaryLHover: Story = {
  ...hover,
  render: (args) => <ButtonPrimaryL {...args} />,
};

export const SecondaryMHover: Story = {
  ...hover,
  render: (args) => <ButtonSecondaryM {...args} />,
};

export const SecondaryLHover: Story = {
  ...hover,
  render: (args) => <ButtonSecondaryL {...args} />,
};

export const SoftMHover: Story = {
  ...hover,
  render: (args) => <ButtonSoftM {...args} />,
};

export const SoftLHover: Story = {
  ...hover,
  render: (args) => <ButtonSoftL {...args} />,
};
