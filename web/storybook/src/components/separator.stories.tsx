import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "@allied/ui/separator";

const meta: Meta = { title: "Components/Separator", component: Separator };
export default meta;

export const Both: StoryObj = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-3">
      <p>Above</p>
      <Separator />
      <div className="flex h-6 items-center gap-3">
        <span>Left</span>
        <Separator orientation="vertical" />
        <span>Right</span>
      </div>
    </div>
  ),
};
