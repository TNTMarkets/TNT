import type { Meta, StoryObj } from "@storybook/react-vite";
import { CountBadge } from "./CountBadge.tsx";

const meta = {
  component: CountBadge,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="p-2">
        <Story />
      </div>
    ),
  ],
  args: { count: 3 },
} satisfies Meta<typeof CountBadge>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TwoDigits: Story = {
  args: { count: 12 },
};

export const ThreeDigits: Story = {
  args: { count: 100 },
};
