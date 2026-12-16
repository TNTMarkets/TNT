import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { SearchField } from "./SearchField.tsx";

const meta = {
  component: SearchField,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="w-134 max-w-full p-2">
        <Story />
      </div>
    ),
  ],
  args: {
    "aria-label": "Search listings",
    placeholder: "Search for anything — bikes, sofas, phones...",
    onChange: fn(),
  },
  beforeEach: () => async () => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.unhover(document.body);
    }
  },
} satisfies Meta<typeof SearchField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("searchbox", { name: args["aria-label"] });
    await expect(input).toBeEnabled();
    await userEvent.type(input, "bike");
    await expect(input).toHaveValue("bike");
    await expect(args.onChange).toHaveBeenCalled();
    await userEvent.clear(input);
    input.blur();
  },
};

export const Filled: Story = {
  args: { defaultValue: "Bicycle" },
};

export const Hover: Story = {
  play: async ({ canvas, args }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.hover(
        canvas.getByRole("searchbox", { name: args["aria-label"] }),
      );
    }
  },
};

export const Focus: Story = {
  play: async ({ canvas, args }) => {
    if ("__vitest_browser__" in globalThis) {
      const { userEvent } = await import("vitest/browser");
      await userEvent.tab();
      await expect(
        canvas.getByRole("searchbox", { name: args["aria-label"] }),
      ).toHaveFocus();
    }
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("searchbox", { name: args["aria-label"] }),
    ).toBeDisabled();
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile" } },
};

export const WideContainer: Story = {
  render: (args) => (
    <div style={{ width: 640 }}>
      <SearchField {...args} />
    </div>
  ),
  play: async ({ canvas, args }) => {
    await expect(
      canvas
        .getByRole("searchbox", { name: args["aria-label"] })
        .getBoundingClientRect().width,
    ).toBe(640);
  },
};
