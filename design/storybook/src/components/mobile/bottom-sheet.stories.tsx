import type { Meta, StoryObj } from "@storybook/react-vite";
import { BottomSheet } from "@allied/ui/mobile/bottom-sheet";
import { Button } from "@allied/ui/button";
import { ChoiceList, ChoiceRow } from "@allied/ui/mobile/choice-list";
import { DeviceFrame } from "@allied/ui/mobile/device-frame";
import { ListRow } from "@allied/ui/mobile/list-row";
import { Screen } from "@allied/ui/mobile/screen";
import { ScreenHeader } from "@allied/ui/mobile/screen-header";
import { Slider } from "@allied/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@allied/ui/tabs";

const meta: Meta = { title: "Mobile/BottomSheet", component: BottomSheet };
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
            <ChoiceList label="Remind me" defaultValue="tomorrow">
              <ChoiceRow value="hour" title="In an hour" />
              <ChoiceRow value="tomorrow" title="Tomorrow morning" />
            </ChoiceList>
          </BottomSheet>
        }
      >
        <ListRow title="Reminders" detail="Tomorrow morning" />
      </Screen>
    </DeviceFrame>
  ),
};

/** A long list opens at half of the screen; drag or tap its handle for all of it. */
export const TwoHeights: StoryObj = {
  render: () => (
    <DeviceFrame>
      <Screen
        label="Orders"
        top={<ScreenHeader title="Orders" large />}
        overlay={
          <BottomSheet open detents={["medium", "large"]} resizeLabel="Resize" title="Move to" closeLabel="Close" onClose={() => undefined}>
            <ChoiceList label="Move to" defaultValue="Shelf 2">
              {Array.from({ length: 12 }, (_, i) => `Shelf ${String(i + 1)}`).map((shelf) => (
                <ChoiceRow key={shelf} value={shelf} title={shelf} />
              ))}
            </ChoiceList>
          </BottomSheet>
        }
      />
    </DeviceFrame>
  ),
};

/** Its own head and a button that closes it, in place of the title and the handle. */
export const WithAHead: StoryObj = {
  render: () => (
    <DeviceFrame>
      <Screen
        label="Chapter"
        top={<ScreenHeader title="Chapter" />}
        overlay={
          <BottomSheet
            open
            title="Reading"
            closeButton="Close the menu"
            closeLabel="Close"
            onClose={() => undefined}
            head={
              <Tabs defaultValue="settings">
                <TabsList hug inset>
                  <TabsTrigger value="about">About</TabsTrigger>
                  <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>
              </Tabs>
            }
          >
            <Slider aria-label="Text size" defaultValue={[30]} />
          </BottomSheet>
        }
      />
    </DeviceFrame>
  ),
};
