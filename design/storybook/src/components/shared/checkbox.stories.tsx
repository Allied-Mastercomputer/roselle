import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@allied/ui/checkbox";
import { Label } from "@allied/ui/label";

const meta: Meta = { title: "Shared/Checkbox", component: Checkbox };
export default meta;

const row = (id: string, label: string, props: Parameters<typeof Checkbox>[0]) => (
  <div className="flex items-center gap-row-gap">
    <Checkbox id={id} {...props} />
    <Label htmlFor={id} className="text-copy-14 text-text-primary">
      {label}
    </Label>
  </div>
);

/** Unchecked, checked, partly checked and disabled. */
export const States: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-row-gap">
      {row("c1", "Show tool calls", {})}
      {row("c2", "Cite sources inline", { defaultChecked: true })}
      {row("c3", "All domains", { checked: "indeterminate" })}
      {row("c4", "Disabled", { disabled: true })}
      {row("c5", "Disabled and checked", { disabled: true, defaultChecked: true })}
    </div>
  ),
};

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      {row("p1", "Show tool calls", { defaultChecked: true })}
    </div>
  ),
};
