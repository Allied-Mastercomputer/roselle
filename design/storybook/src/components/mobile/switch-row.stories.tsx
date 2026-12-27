import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListSection } from "@allied/ui/mobile/list-section";
import { SwitchRow } from "@allied/ui/mobile/switch-row";
import { PackageIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Mobile/SwitchRow", component: SwitchRow };
export default meta;

/** Settings that are on or off; a tap anywhere on the row turns it. */
export const Settings: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground py-panel-padding text-text-primary">
      <ListSection title="Messages" note="Changes apply at once.">
        <SwitchRow title="Messages from buyers" defaultChecked />
        <SwitchRow title="Parcels" detail="When one is sent or comes back" leading={<PackageIcon aria-hidden />} />
        <SwitchRow title="Weekly report" detail="Needs an email address" disabled />
      </ListSection>
    </div>
  ),
};
