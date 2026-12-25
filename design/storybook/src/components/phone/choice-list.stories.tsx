import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChoiceList, ChoiceRow } from "@allied/ui/phone/choice-list";

const meta: Meta = { title: "Phone/ChoiceList", component: ChoiceList };
export default meta;

/** One choice, with a check on the picked one. */
export const OneOfFew: StoryObj = {
  render: () => (
    <div data-layer="phone" className="w-full max-w-dialog-narrow bg-surface-ground py-panel-padding text-text-primary">
      <div className="px-(--am-phone-margin-compact)">
        <ChoiceList label="Refund" defaultValue="full">
          <ChoiceRow value="full" title="Refund in full" detail="The buyer keeps nothing" />
          <ChoiceRow value="half" title="Refund half" detail="The buyer keeps the parcel" />
          <ChoiceRow value="none" title="Do not refund" disabled />
        </ChoiceList>
      </div>
    </div>
  ),
};
