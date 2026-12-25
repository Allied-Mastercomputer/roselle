import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "@allied/ui/field";
import { Input } from "@allied/ui/input";
import { FormStep } from "@allied/ui/form-step";

const meta: Meta = { title: "Shared/Forms/FormStep", component: FormStep };
export default meta;

/** Two parts of a page that is filled in from top to bottom. */
export const Steps: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-section-gap">
      <FormStep step={1} title="What is it?">
        <p className="text-copy-14 text-text-secondary">A guide, a report or a set of notes.</p>
      </FormStep>
      <FormStep step={2} title="Name">
        <Field label="Title">
          <Input defaultValue="Field notes" />
        </Field>
      </FormStep>
    </div>
  ),
};
