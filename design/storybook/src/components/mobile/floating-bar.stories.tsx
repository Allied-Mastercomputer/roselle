import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { DeviceFrame } from "@allied/ui/mobile/device-frame";
import { FloatingBar } from "@allied/ui/mobile/floating-bar";
import { ListRow } from "@allied/ui/mobile/list-row";
import { Screen } from "@allied/ui/mobile/screen";
import { ScreenHeader } from "@allied/ui/mobile/screen-header";

const meta: Meta = { title: "Mobile/FloatingBar", component: FloatingBar };
export default meta;

/** Over the end of a screen, with the act the screen is for. */
export const OnAScreen: StoryObj = {
  render: () => (
    <DeviceFrame>
      <Screen
        label="A work"
        top={<ScreenHeader title="A work" />}
        floating={
          <FloatingBar turns>
            <span className="min-w-0 flex-1 truncate">The long river</span>
            <Button>Read</Button>
          </FloatingBar>
        }
      >
        <ListRow title="Chapter 1" />
      </Screen>
    </DeviceFrame>
  ),
};
