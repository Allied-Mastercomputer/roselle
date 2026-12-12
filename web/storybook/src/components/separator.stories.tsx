import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "@allied/ui/separator";

const meta: Meta = { title: "Components/Separator", component: Separator };
export default meta;

export const Both: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-stack-gap">
      <p>Above</p>
      <Separator />
      <div className="flex h-icon-xl items-center gap-stack-gap">
        <span>Left</span>
        <Separator orientation="vertical" />
        <span>Right</span>
      </div>
    </div>
  ),
};
