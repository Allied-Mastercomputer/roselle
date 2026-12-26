import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Stepper } from "@allied/ui/mobile/stepper";

const meta: Meta = { title: "Mobile/Stepper", component: Stepper };
export default meta;

function Demo() {
  const [value, setValue] = useState(19);
  const [limit, setLimit] = useState(3);
  return (
    <div className="flex flex-col items-start gap-section-gap">
      <Stepper label="Text size" value={value} min={12} max={40} lessLabel="Smaller" moreLabel="Larger" onValueChange={setValue} />
      <Stepper label="Limit" value={limit} shown={`$${String(limit)}.00`} min={1} max={3} lessLabel="Lower" moreLabel="Higher" onValueChange={setLimit} />
    </div>
  );
}

/** Inside its range, and at the end of it. */
export const Range: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <Demo />
    </div>
  ),
};
