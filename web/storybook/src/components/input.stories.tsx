import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@allied/ui/input";

const meta: Meta = { title: "Components/Input", component: Input };
export default meta;

export const States: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-stack-gap">
      <Input aria-label="Title" placeholder="Chapter title" />
      <Input aria-label="Title" defaultValue="The letter from the north" />
      <Input aria-label="Title" aria-invalid defaultValue="" placeholder="A title is needed" />
      <Input aria-label="Title" disabled placeholder="Disabled" />
    </div>
  ),
};
