import type { Meta, StoryObj } from "@storybook/react-vite";
import { SelectRow } from "@allied/ui/mobile/select-row";

const meta: Meta = { title: "Mobile/SelectRow", component: SelectRow };
export default meta;

/** Settings with their values. */
export const Values: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <div className="flex flex-col divide-y divide-line-subtle">
        <SelectRow label="Currency" value="Dollar" onOpen={() => undefined} />
        <SelectRow label="Remind me" detail="Once for each open order" value="Tomorrow" onOpen={() => undefined} />
      </div>
    </div>
  ),
};
