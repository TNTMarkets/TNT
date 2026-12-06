import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ButtonPrimaryL, ButtonPrimaryM } from "./Button.tsx";

const meta = {
  component: ButtonPrimaryM,
  parameters: { layout: "centered" },
  args: { children: "Button", onClick: fn() },
} satisfies Meta<typeof ButtonPrimaryM>;
export default meta;

type Story = StoryObj<typeof meta>;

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
