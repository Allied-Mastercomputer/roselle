import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { HighlightPicker, type HighlightColour } from "@allied/ui/highlight-picker";

const meta: Meta = { title: "Shared/HighlightPicker", component: HighlightPicker };
export default meta;

function Colours() {
  const [colour, setColour] = useState<HighlightColour | undefined>("yellow");
  return (
    <HighlightPicker
      label="Highlight"
      names={{ yellow: "Yellow", red: "Red", green: "Green", blue: "Blue" }}
      value={colour}
      onValueChange={setColour}
    />
  );
}

/** The four colours, yellow in use. */
export const Picked: StoryObj = { render: () => <Colours /> };

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow">
      <Colours />
    </div>
  ),
};
