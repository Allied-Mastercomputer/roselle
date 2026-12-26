import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { ShortcutList, ShortcutRow } from "@allied/ui/desktop/shortcut-list";

const meta: Meta = { title: "Desktop/ShortcutList", component: ShortcutList };
export default meta;

/** Keys, a second way, the mouse, keys that are not set and keys that do not work. */
export const Shortcuts: StoryObj = {
  render: () => (
    <div className="max-w-dialog-width">
      <ShortcutList title="Everywhere" action={<Button variant="link">Change</Button>}>
        <ShortcutRow label="Take a picture" keys={[["Ctrl", "Shift", "1"]]} />
        <ShortcutRow label="Take what is lit" keys={[["Enter"], ["Space"]]} />
        <ShortcutRow label="Cancel" gesture="Right click" keys={[["Esc"]]} />
        <ShortcutRow label="Show or hide keys" unset="Not set" />
        <ShortcutRow label="Record, or stop" keys={[["Ctrl", "Shift", "2"]]} warning="Taken by another program" />
      </ShortcutList>
    </div>
  ),
};

/** Something to know about, without keys. */
export const Features: StoryObj = {
  render: () => (
    <div className="max-w-dialog-width">
      <ShortcutList title="Good to know">
        <ShortcutRow label="Join pictures" detail="Pick several in the library and make one picture of them." />
      </ShortcutList>
    </div>
  ),
};
