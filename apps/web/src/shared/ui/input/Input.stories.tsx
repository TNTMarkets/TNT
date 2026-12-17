import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Input } from "./Input.tsx";

const meta = {
  component: Input,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="w-94 max-w-full p-2">
        <Story />
      </div>
    ),
  ],
  args: { "aria-label": "Listing title", placeholder: "Enter title" },
  beforeEach: () => async () => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.unhover(document.body);
    }
  },
} satisfies Meta<typeof Input>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await expect(input.getBoundingClientRect().width).toBe(360);
  },
};

export const Search: Story = {
  args: { variant: "search", type: "search" },
};

export const WideContainer: Story = {
  render: (args) => (
    <div style={{ width: 640 }}>
      <Input {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox").getBoundingClientRect().width,
    ).toBe(640);
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile" } },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByRole("textbox")).fontSize).toBe(
      "16px",
    );
  },
};

export const Hover: Story = {
  play: async ({ canvas }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.hover(canvas.getByRole("textbox"));
    }
  },
};

export const Focus: Story = {
  play: async ({ canvas }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.tab();
      await expect(canvas.getByRole("textbox")).toHaveFocus();
    }
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Bicycle" },
};
