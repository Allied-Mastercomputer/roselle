import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActionBar } from "@allied/ui/mobile/action-bar";
import { Button } from "@allied/ui/button";

const meta: Meta = { title: "Mobile/ActionBar", component: ActionBar };
export default meta;

/** A note and one action, two others beside the main one, and the main one at full width. */
export const Layouts: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <div className="flex flex-col gap-section-gap">
        <ActionBar note="2 agreed, 2 need you">
          <Button>Pay all</Button>
        </ActionBar>
        <ActionBar
          others={
            <>
              <Button variant="secondary">Say more</Button>
              <Button variant="secondary">Drop</Button>
            </>
          }
        >
          <Button>Agree</Button>
        </ActionBar>
        <ActionBar stacked note="About 8 minutes" others={<Button variant="ghost">Not now</Button>}>
          <Button>Pay 3 refunds</Button>
        </ActionBar>
      </div>
    </div>
  ),
};
