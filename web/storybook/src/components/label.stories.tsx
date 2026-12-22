import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@allied/ui/input";
import { Label } from "@allied/ui/label";

const meta: Meta = { title: "Components/Label", component: Label };
export default meta;

export const AboveAnInput: StoryObj = {
  render: () => (
    <div className="flex max-w-field-width flex-col gap-inline-gap">
      <Label htmlFor="project-name">Project name</Label>
      <Input id="project-name" defaultValue="billing" />
    </div>
  ),
};
