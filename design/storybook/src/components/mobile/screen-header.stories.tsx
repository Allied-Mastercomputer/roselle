import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenHeader } from "@allied/ui/mobile/screen-header";
import { SearchIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";

const meta: Meta = { title: "Mobile/ScreenHeader", component: ScreenHeader };
export default meta;

/** Further in: the way back, and a line under the title. */
export const Back: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <ScreenHeader title="Order 1182" detail="Refund 1 of 3" leaveLabel="Back" onLeave={() => undefined} />
    </div>
  ),
};

/** Opened over another screen: it closes. */
export const Close: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <ScreenHeader title="New note" leave="close" leaveLabel="Close" onLeave={() => undefined} />
    </div>
  ),
};

/** A main place's first screen: no way back, one action. */
export const First: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <ScreenHeader
        title="Orders"
        large
        actions={
          <Button variant="ghost" size="icon" aria-label="Search">
            <SearchIcon aria-hidden />
          </Button>
        }
      />
    </div>
  ),
};

/** A title longer than the bar is cut, never wrapped. */
export const LongTitle: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <ScreenHeader title="A title that is much longer than the bar can ever hold" detail="Refund 1 of 3" leaveLabel="Back" onLeave={() => undefined} />
    </div>
  ),
};

/** The title at the left of the bar. */
export const AtTheStart: StoryObj = {
  render: () => (
    <div data-layer="mobile">
      <ScreenHeader start title="Library" actions={<Button variant="ghost">Edit</Button>} />
    </div>
  ),
};
