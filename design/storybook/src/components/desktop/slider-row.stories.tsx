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
function Brightness() {
  const [value, setValue] = useState(52);
  const [on, setOn] = useState(true);
  return (
    <div className="w-popover-width">
      <SliderRow
        label="Brightness"
        value={value}
        shown={on ? "" : String(value)}
        automatic={{ label: "Automatic", on, onChange: setOn }}
        onValueChange={(next) => {
          setValue(next);
          setOn(false);
        }}
      />
    </div>
  );
}

/** A value the device sets by itself until the slider is moved. */
export const Automatic: StoryObj = { render: () => <Brightness /> };
