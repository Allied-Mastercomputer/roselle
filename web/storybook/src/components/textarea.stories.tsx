import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "@allied/ui/textarea";

const meta: Meta = { title: "Components/Textarea", component: Textarea };
export default meta;

export const States: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-width flex-col gap-stack-gap">
      <Textarea aria-label="Note" placeholder="A note for the next chapter" />
      <Textarea aria-label="Note" defaultValue={"夜色沉沉，城墙上的灯一盏接一盏亮起。\nThe second line of the note."} />
      <Textarea aria-label="Note" disabled placeholder="Disabled" />
    </div>
  ),
};
