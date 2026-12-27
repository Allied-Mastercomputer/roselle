import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { PlacePicker, type Place } from "@allied/ui/desktop/place-picker";

const meta: Meta = { title: "Desktop/PlacePicker", component: PlacePicker };
export default meta;

const names: Record<Place, string> = {
  "top-left": "Upper left",
  top: "Upper middle",
  "top-right": "Upper right",
  left: "Left",
  middle: "Middle",
  right: "Right",
  "bottom-left": "Lower left",
  bottom: "Lower middle",
  "bottom-right": "Lower right",
};

function Camera() {
  const [place, setPlace] = useState<Place>("bottom-left");
  return (
    <div className="w-popover-width">
      <PlacePicker label="Where the camera stands" names={names} value={place} onValueChange={setPlace} />
    </div>
  );
}

/** Nine places on a small screen. */
export const Default: StoryObj = { render: () => <Camera /> };
