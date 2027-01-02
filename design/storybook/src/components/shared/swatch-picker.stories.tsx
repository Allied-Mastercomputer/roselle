import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SwatchPicker } from "@allied/ui/swatch-picker";

const meta: Meta = { title: "Shared/SwatchPicker", component: SwatchPicker };
export default meta;

const swatches = [
  { value: "red", label: "Red", colour: "crimson" },
  { value: "amber", label: "Amber", colour: "orange" },
  { value: "green", label: "Green", colour: "seagreen" },
  { value: "blue", label: "Blue", colour: "royalblue" },
  { value: "ink", label: "Ink", colour: "black" },
];

function Marks({ check = false }: { readonly check?: boolean }) {
  const [value, setValue] = useState("amber");
  return <SwatchPicker check={check} fill={check} label="Mark colour" swatches={swatches} value={value} onValueChange={setValue} />;
}

/** The colours an app marks with; they are the app's own. */
export const Colours: StoryObj = { render: () => <Marks /> };

/** Spread over a row, with a check on the picked one. */
export const Filling: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="max-w-dialog-narrow">
      <Marks check />
    </div>
  ),
};
