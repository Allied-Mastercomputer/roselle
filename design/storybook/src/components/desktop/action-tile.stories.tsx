import type { Meta, StoryObj } from "@storybook/react-vite";
import { CameraIcon, CircleDotIcon } from "@allied/ui/icons";
import { ActionTile } from "@allied/ui/desktop/action-tile";

const meta: Meta = { title: "Desktop/ActionTile", component: ActionTile };
export default meta;

/** The two things a window is opened for. */
export const Two: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow gap-row-gap">
      <ActionTile primary icon={<CameraIcon />} label="Capture" hint="Ctrl + Shift + 1" onClick={() => undefined} />
      <ActionTile live icon={<CircleDotIcon />} label="Record" hint="Ctrl + Shift + 2" onClick={() => undefined} />
    </div>
  ),
};
