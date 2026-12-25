import type { Meta, StoryObj } from "@storybook/react-vite";
import { BottomSheet } from "@allied/ui/phone/bottom-sheet";
import { Button } from "@allied/ui/button";
import { DeviceFrame } from "@allied/ui/phone/device-frame";
import { ListRow } from "@allied/ui/phone/list-row";
import { Screen } from "@allied/ui/phone/screen";
import { ScreenHeader } from "@allied/ui/phone/screen-header";

const meta: Meta = { title: "Phone/BottomSheet", component: BottomSheet };
export default meta;

/** A choice over the screen it belongs to. */
export const Open: StoryObj = {
  render: () => (
    <DeviceFrame>
      <Screen
        label="Settings"
        top={<ScreenHeader title="Settings" />}
        overlay={
          <BottomSheet open title="Remind me" description="Once for each open order." closeLabel="Close" onClose={() => undefined} actions={<Button>Save</Button>}>
            <div className="-mx-(--am-phone-margin-compact) flex flex-col">
              <ListRow title="In an hour" onSelect={() => undefined} trailing=" " />
              <ListRow title="Tomorrow morning" selected onSelect={() => undefined} trailing="Chosen" />
            </div>
          </BottomSheet>
        }
      >
        <ListRow title="Reminders" detail="Tomorrow morning" />
      </Screen>
    </DeviceFrame>
  ),
};
