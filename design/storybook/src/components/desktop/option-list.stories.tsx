import type { Meta, StoryObj } from "@storybook/react-vite";
import { KeyboardIcon, MicIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";
import { OptionList, OptionRow } from "@allied/ui/desktop/option-list";
import { Switch } from "@allied/ui/switch";

const meta: Meta = { title: "Desktop/OptionList", component: OptionList };
export default meta;

/** On and off, with what each is set to. */
export const Switches: StoryObj = {
  render: () => (
    <div className="max-w-dialog-narrow">
      <OptionList label="Recorded with it">
        <OptionRow icon={<MicIcon />} label="Microphone" value="Headset" control={<Switch defaultChecked />} />
        <OptionRow icon={<KeyboardIcon />} label="Keys" value="Off" control={<Switch />} />
      </OptionList>
    </div>
  ),
};

/** A value to change, and one that needs a look. */
export const Values: StoryObj = {
  render: () => (
    <div className="max-w-dialog-width">
      <OptionList label="Shortcuts">
        <OptionRow label="Capture" detail="An area, a window or a screen" control={<Button variant="secondary">Ctrl + Shift + 1</Button>} />
        <OptionRow disabled label="Record a tab" detail="No browser is open" control={<Button variant="secondary" disabled>None</Button>} />
        <OptionRow warning label="Hide keys" detail="Another app uses it" control={<Button variant="secondary">Ctrl + Shift + K</Button>} />
      </OptionList>
    </div>
  ),
};
