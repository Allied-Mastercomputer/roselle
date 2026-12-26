import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChoiceList, ChoiceRow } from "@allied/ui/mobile/choice-list";

const meta: Meta = { title: "Mobile/ChoiceList", component: ChoiceList };
export default meta;

/** One choice, with a check on the picked one. */
export const OneOfFew: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground py-panel-padding text-text-primary">
      <div className="px-(--am-mobile-margin-compact)">
        <ChoiceList label="Refund" defaultValue="full">
          <ChoiceRow value="full" title="Refund in full" detail="The buyer keeps nothing" />
          <ChoiceRow value="half" title="Refund half" detail="The buyer keeps the parcel" />
          <ChoiceRow value="none" title="Do not refund" disabled />
        </ChoiceList>
      </div>
    </div>
  ),
};
