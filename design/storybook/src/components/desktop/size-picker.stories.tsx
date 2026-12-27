import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SizePicker, type SizeOption } from "@allied/ui/desktop/size-picker";
import { Toolbar } from "@allied/ui/desktop/toolbar";

const meta: Meta = { title: "Desktop/SizePicker", component: SizePicker };
export default meta;

const lines: readonly SizeOption[] = [
  { value: "thin", label: "Thin", line: 2 },
  { value: "medium", label: "Medium", line: 4 },
  { value: "thick", label: "Thick", line: 7 },
  { value: "heavy", label: "Heavy", line: 11 },
];
const words: readonly SizeOption[] = [
  { value: "thin", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "thick", label: "Large" },
  { value: "heavy", label: "Huge" },
];

function One({ options, label }: { readonly options: readonly SizeOption[]; readonly label: string }) {
  const [value, setValue] = useState("medium");
  return (
    <Toolbar label={label}>
      <SizePicker label={label} options={options} value={value} onValueChange={setValue} />
    </Toolbar>
  );
}

/** Of a line. */
export const Line: StoryObj = { render: () => <One label="Thickness" options={lines} /> };

/** Of words. */
export const Words: StoryObj = { render: () => <One label="Size of the words" options={words} /> };
