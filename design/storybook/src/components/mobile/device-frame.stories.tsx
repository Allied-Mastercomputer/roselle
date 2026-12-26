import type { Meta, StoryObj } from "@storybook/react-vite";
import { DeviceFrame } from "@allied/ui/mobile/device-frame";
import { Screen } from "@allied/ui/mobile/screen";
import { ScreenHeader } from "@allied/ui/mobile/screen-header";

const meta: Meta = { title: "Mobile/DeviceFrame", component: DeviceFrame };
export default meta;

/** The drawn phone around an empty screen; for boards only. */
export const Empty: StoryObj = {
  render: () => (
    <DeviceFrame>
      <Screen label="Empty" top={<ScreenHeader title="Title" />} />
    </DeviceFrame>
  ),
};
