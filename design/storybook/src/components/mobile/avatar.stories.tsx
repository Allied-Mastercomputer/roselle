import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "@allied/ui/mobile/avatar";
import { MonitorIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Mobile/Avatar", component: Avatar };
export default meta;

/** Letters and an icon. */
export const Marks: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex gap-row-gap">
      <Avatar name="Mai Tran">MT</Avatar>
      <Avatar name="Shop computer">
        <MonitorIcon aria-hidden />
      </Avatar>
    </div>
  ),
};
