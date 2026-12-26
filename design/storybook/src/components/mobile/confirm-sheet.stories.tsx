import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConfirmSheet } from "@allied/ui/mobile/confirm-sheet";
import { DeviceFrame } from "@allied/ui/mobile/device-frame";
import { Screen } from "@allied/ui/mobile/screen";
import { ScreenHeader } from "@allied/ui/mobile/screen-header";

const meta: Meta = { title: "Mobile/ConfirmSheet", component: ConfirmSheet };
export default meta;

const none = () => undefined;

/** One that spends, and one that removes. */
export const Asking: StoryObj = {
  render: () => (
    <div className="flex gap-region-gap">
      <DeviceFrame>
        <Screen
          label="Refunds"
          top={<ScreenHeader title="Refunds" />}
          overlay={
            <ConfirmSheet open title="Pay 3 refunds now?" description="The buyers get a message each." confirmLabel="Pay $84.20" cancelLabel="Not now" onConfirm={none} onCancel={none}>
              <p className="text-copy-14 text-text-secondary">One refund still needs your word. It stays in the list.</p>
            </ConfirmSheet>
          }
        />
      </DeviceFrame>
      <DeviceFrame>
        <Screen
          label="Draft"
          top={<ScreenHeader title="Draft" />}
          overlay={
            <ConfirmSheet open destructive title="Delete this draft?" description="It cannot be brought back." confirmLabel="Delete the draft" cancelLabel="Keep it" onConfirm={none} onCancel={none} />
          }
        />
      </DeviceFrame>
    </div>
  ),
};
