import type { Meta, StoryObj } from "@storybook/react-vite";
import { EdgeTab } from "@allied/ui/desktop/edge-tab";
import { CameraIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Desktop/EdgeTab", component: EdgeTab };
export default meta;

const icon = <CameraIcon aria-hidden />;

/** At rest on each edge, and open. */
export const Default: StoryObj = {
  render: () => (
    <div className="flex items-center gap-region-gap">
      <EdgeTab edge="left" icon={icon} label="Quick actions" />
      <EdgeTab edge="right" icon={icon} label="Quick actions" />
      <EdgeTab edge="top" icon={icon} label="Quick actions" />
      <EdgeTab edge="bottom" icon={icon} label="Quick actions" />
      <EdgeTab edge="right" icon={icon} label="Quick actions" aria-expanded />
    </div>
  ),
};
