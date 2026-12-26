import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SwatchPicker } from "@allied/ui/desktop/swatch-picker";

const meta: Meta = { title: "Desktop/SwatchPicker", component: SwatchPicker };
export default meta;

const swatches = [
  { value: "red", label: "Red", colour: "crimson" },
  { value: "amber", label: "Amber", colour: "orange" },
  { value: "green", label: "Green", colour: "seagreen" },
  { value: "blue", label: "Blue", colour: "royalblue" },
  { value: "ink", label: "Ink", colour: "black" },
];

function Marks() {
  const [value, setValue] = useState("red");
  return <SwatchPicker label="Mark colour" swatches={swatches} value={value} onValueChange={setValue} />;
}

/** The colours an app marks with; they are the app's own. */
export const Colours: StoryObj = { render: () => <Marks /> };
