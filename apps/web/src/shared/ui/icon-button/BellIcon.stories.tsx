import type { Meta, StoryObj } from "@storybook/react-vite";
import { BellIcon } from "./BellIcon.tsx";

const meta = {
  component: BellIcon,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="text-foreground">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BellIcon>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
