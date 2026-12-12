import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from "@allied/ui/progress";

const meta: Meta = { title: "Components/Progress", component: Progress };
export default meta;

export const Values: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-section-gap">
      {[0, 30, 75, 100].map((value) => (
        <Progress key={value} value={value} aria-label={`${value} percent`} />
      ))}
    </div>
  ),
};
