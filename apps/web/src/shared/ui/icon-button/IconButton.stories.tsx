import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { BellIcon } from "./BellIcon.tsx";
import { IconButton } from "./IconButton.tsx";

const meta = {
  component: IconButton,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="p-2">
        <Story />
      </div>
    ),
  ],
  args: {
    "aria-label": "Notifications",
    children: <BellIcon />,
    onClick: fn(),
  },
  beforeEach: () => async () => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.unhover(document.body);
    }
  },
} satisfies Meta<typeof IconButton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Notifications" });
    await expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
    button.blur();
  },
};

export const Hover: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Notifications" });
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.hover(button);
    } else {
      await userEvent.hover(button);
    }
  },
};

export const Focus: Story = {
  play: async ({ canvas }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.tab();
    } else {
      await userEvent.tab();
    }
    await expect(
      canvas.getByRole("button", { name: "Notifications" }),
    ).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Notifications" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const AriaDisabled: Story = {
  args: { "aria-disabled": true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Notifications" });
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
