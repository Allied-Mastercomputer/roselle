import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { LayoutPicker, type LayoutOption } from "@allied/ui/desktop/layout-picker";

const meta: Meta = { title: "Desktop/LayoutPicker", component: LayoutPicker };
export default meta;

const options: readonly LayoutOption[] = [
  { value: "row", label: "Side by side", cells: [[6, 25, 28, 50], [36, 25, 28, 50], [66, 25, 28, 50]] },
  { value: "column", label: "Stacked", cells: [[30, 6, 40, 28], [30, 36, 40, 28], [30, 66, 40, 28]] },
  { value: "large", label: "One large, the others beside it", cells: [[6, 10, 56, 80], [65, 10, 29, 38], [65, 52, 29, 38]] },
  { value: "free", label: "Free", cells: [[8, 12, 40, 40], [54, 24, 36, 36], [28, 58, 34, 32]] },
];

function Sheet() {
  const [value, setValue] = useState("large");
  return (
    <div className="w-popover-width">
      <LayoutPicker label="Pictures" options={options} value={value} onValueChange={setValue} />
    </div>
  );
}

/** Three pictures on a sheet. */
export const Pictures: StoryObj = { render: () => <Sheet /> };
