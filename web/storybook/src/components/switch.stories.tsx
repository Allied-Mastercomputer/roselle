import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "@allied/ui/switch";

const meta: Meta = { title: "Components/Switch", component: Switch };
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
