import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyIcon, FolderIcon, TrashIcon } from "@allied/ui/icons";
import { Menu, MenuItem, MenuSeparator, MenuTitle } from "@allied/ui/desktop/menu";

const meta: Meta = { title: "Desktop/Menu", component: Menu };
export default meta;

/** What a right click offers. */
export const Actions: StoryObj = {
  render: () => (
    <Menu label="Picture">
      <MenuItem icon={<CopyIcon aria-hidden />} label="Copy" keys={["Ctrl", "C"]} onSelect={() => undefined} />
      <MenuItem icon={<FolderIcon aria-hidden />} label="Show in folder" onSelect={() => undefined} />
      <MenuItem label="Send" detail="No network" disabled onSelect={() => undefined} />
      <MenuSeparator />
      <MenuItem icon={<TrashIcon aria-hidden />} label="Move to the bin" danger onSelect={() => undefined} />
    </Menu>
  ),
};

/** One of a few under a title. */
export const Choices: StoryObj = {
  render: () => (
    <Menu label="Microphone">
      <MenuTitle>Microphone</MenuTitle>
      <MenuItem label="USB headset" checked onSelect={() => undefined} />
      <MenuItem label="Built-in" checked={false} onSelect={() => undefined} />
    </Menu>
  ),
};
