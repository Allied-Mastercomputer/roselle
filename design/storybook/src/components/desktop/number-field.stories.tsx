import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { NumberField } from "@allied/ui/desktop/number-field";
import { Toolbar } from "@allied/ui/desktop/toolbar";

const meta: Meta = { title: "Desktop/NumberField", component: NumberField };
export default meta;

function Sized() {
  const [size, setSize] = useState(18);
  return (
    <Toolbar label="Text">
      <NumberField label="Size of the text" min={6} max={200} value={size} presets={[12, 14, 18, 24, 32, 48, 64]} onValueChange={setSize} />
    </Toolbar>
  );
}

function Place() {
  const [place, setPlace] = useState({ X: 378, Y: 242, W: 168, H: 58 });
  return (
    <div className="grid w-panel-min grid-cols-2 gap-row-gap">
      {(["X", "Y", "W", "H"] as const).map((unit) => (
        <NumberField
          key={unit}
          plain
          label={unit}
          unit={unit}
          min={0}
          max={9999}
          value={place[unit]}
          onValueChange={(value) => {
            setPlace({ ...place, [unit]: value });
          }}
        />
      ))}
    </div>
  );
}

/** Typed, stepped, or one of the usual. */
export const Presets: StoryObj = { render: () => <Sized /> };

/** Four that belong together, without their buttons. */
export const Plain: StoryObj = { render: () => <Place /> };
