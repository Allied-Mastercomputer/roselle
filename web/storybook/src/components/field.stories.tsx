import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "@allied/ui/field";
import { Input } from "@allied/ui/input";
import { Textarea } from "@allied/ui/textarea";

const meta: Meta = { title: "Components/Field", component: Field };
export default meta;

/** A label, the control and a line of help; an error takes the help's place. */
export const States: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-section-gap">
      <Field label="Project name" description="Shown at the top of the sidebar.">
        <Input defaultValue="billing" />
      </Field>
      <Field label="Truth branch" error="The branch trunk does not exist in ../app.">
        <Input defaultValue="trunk" />
      </Field>
      <Field label="Notes">
        <Textarea placeholder="What this knowledge base covers" />
      </Field>
    </div>
  ),
};
