import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckRow } from "@allied/ui/mobile/check-row";
import { ListSection } from "@allied/ui/mobile/list-section";

const meta: Meta = { title: "Mobile/CheckRow", component: CheckRow };
export default meta;

/** A list where several can be picked. */
export const Several: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground py-panel-padding text-text-primary">
      <ListSection title="Orders to refund">
        <CheckRow title="Order 1177" detail="Parcel came back" defaultChecked />
        <CheckRow title="Order 1182" detail="Paid twice" />
        <CheckRow title="All orders" checked="indeterminate" />
      </ListSection>
    </div>
  ),
};
