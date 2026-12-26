import type { Meta, StoryObj } from "@storybook/react-vite";
import { Screen } from "@allied/ui/mobile/screen";
import { ActionBar } from "@allied/ui/mobile/action-bar";
import { DeviceFrame } from "@allied/ui/mobile/device-frame";
import { ListRow } from "@allied/ui/mobile/list-row";
import { ListSection } from "@allied/ui/mobile/list-section";
import { ScreenHeader } from "@allied/ui/mobile/screen-header";
import { Button } from "@allied/ui/button";

const meta: Meta = { title: "Mobile/Screen", component: Screen };
export default meta;

/** A list with its bar and its action, inside a drawn phone. */
export const Whole: StoryObj = {
  render: () => (
    <DeviceFrame>
      <Screen
        label="Refunds"
        top={<ScreenHeader title="Refunds" detail="3 wait for you" leaveLabel="Back" onLeave={() => undefined} />}
        bottom={
          <ActionBar note="2 agreed, 1 needs you">
            <Button>Pay all</Button>
          </ActionBar>
        }
      >
        <ListSection title="Needs your word">
          <ListRow overline="Order 1182" title="Paid twice in one minute" detail="Proposal ready" onSelect={() => undefined} />
        </ListSection>
        <ListSection title="Agreed">
          <ListRow title="Parcel came back" detail="Order 1177" onSelect={() => undefined} />
          <ListRow title="Wrong size sent" detail="Order 1169" onSelect={() => undefined} />
        </ListSection>
      </Screen>
    </DeviceFrame>
  ),
};
