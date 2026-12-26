import type { Meta, StoryObj } from "@storybook/react-vite";
import { CountBadge } from "@allied/ui/desktop/count-badge";

const meta: Meta = { title: "Desktop/CountBadge", component: CountBadge };
export default meta;

/** Two pictures in their order. */
export const Numbers: StoryObj = {
  render: () => (
    <div className="flex gap-row-gap">
      <CountBadge value={1} colour="crimson" ink="white" />
      <CountBadge value={2} colour="crimson" ink="white" />
    </div>
  ),
};
