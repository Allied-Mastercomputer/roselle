import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Field } from "@allied/ui/field";
import { Fieldset } from "@allied/ui/fieldset";
import { Input } from "@allied/ui/input";

const meta: Meta = { title: "Components/Fieldset", component: Fieldset };
export default meta;

export const WithFooter: StoryObj = {
  render: () => (
    <Fieldset
      legend="Sources"
      description="The repositories this knowledge base reads."
      footer={
        <>
          <span className="flex-1">A new source is scanned before its pages are written.</span>
          <Button size="sm">Save</Button>
        </>
      }
      className="max-w-dialog-width"
    >
      <Field label="Repository folder">
        <Input defaultValue="repos/billing-service" />
      </Field>
    </Fieldset>
  ),
};

export const Disabled: StoryObj = {
  render: () => (
    <Fieldset disabled legend="Transfer the project" description="Only an owner can move a project." className="max-w-dialog-width">
      <Field label="New owner">
        <Input placeholder="name@example.org" />
      </Field>
    </Fieldset>
  ),
};
