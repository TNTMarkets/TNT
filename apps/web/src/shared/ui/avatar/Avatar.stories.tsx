import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Avatar } from "./Avatar.tsx";

const meta = {
  component: Avatar,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="p-2">
        <Story />
      </div>
    ),
  ],
  args: { initials: "AK" },
} satisfies Meta<typeof Avatar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const S: Story = {
  args: { size: "s" },
};

export const SOnline: Story = {
  args: { size: "s", onlineLabel: "Online" },
};

export const M: Story = {
  args: { size: "m" },
};

export const MOnline: Story = {
  args: { size: "m", onlineLabel: "Online" },
};

export const L: Story = {
  args: { size: "l" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("AK")).toBeVisible();
    await expect(canvas.queryByRole("img")).not.toBeInTheDocument();
  },
};

export const LOnline: Story = {
  args: { size: "l", onlineLabel: "Online" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Online" })).toBeVisible();
  },
};
