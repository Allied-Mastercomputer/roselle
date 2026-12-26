import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "@allied/ui/switch";

const meta: Meta = { title: "Shared/Switch", component: Switch };
export default meta;

export const States: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-stack-gap">
      {[
        { label: "Off", checked: false },
        { label: "On", checked: true },
        { label: "Disabled", checked: false, disabled: true },
      ].map(({ label, checked, disabled }) => (
        <label key={label} className="flex items-center gap-row-gap text-body">
          <Switch defaultChecked={checked} disabled={disabled} />
          {label}
        </label>
      ))}
    </div>
  ),
};

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      <label className="flex min-h-control-height items-center gap-row-gap text-body">
        <Switch defaultChecked />
        On
      </label>
    </div>
  ),
};
