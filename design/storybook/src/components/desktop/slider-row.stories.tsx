import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SliderRow } from "@allied/ui/desktop/slider-row";

const meta: Meta = { title: "Desktop/SliderRow", component: SliderRow };
export default meta;

function Volume() {
  const [value, setValue] = useState(80);
  return (
    <div className="w-popover-width">
      <SliderRow label="Microphone" value={value} shown={`${String(value)} %`} onValueChange={setValue} />
    </div>
  );
}

/** A sound level. */
export const Default: StoryObj = { render: () => <Volume /> };
