import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppWindowIcon, MonitorIcon, ScanIcon, ScissorsIcon, SendIcon } from "@allied/ui/icons";
import { useState } from "react";
import { ChoiceTile } from "@allied/ui/desktop/choice-tile";

const meta: Meta = { title: "Desktop/ChoiceTile", component: ChoiceTile };
export default meta;

const sources = [
  { value: "screen", label: "Screen", detail: "2 connected", icon: <MonitorIcon aria-hidden /> },
  { value: "window", label: "Window", detail: "6 open", icon: <AppWindowIcon aria-hidden /> },
  { value: "region", label: "Region", detail: "Drag a box", icon: <ScanIcon aria-hidden /> },
];
const ways = [
  { value: "quick", label: "Quick", detail: "Done at Stop", icon: <SendIcon aria-hidden /> },
  { value: "edit", label: "Edit first", detail: "Trim and zoom", icon: <ScissorsIcon aria-hidden /> },
];

function Row({ items, wide = false }: { readonly items: typeof sources; readonly wide?: boolean }) {
  const [value, setValue] = useState(items[0]?.value);
  return (
    <div className="flex max-w-dialog-narrow gap-row-gap">
      {items.map((item) => (
        <ChoiceTile
          key={item.value}
          icon={item.icon}
          label={item.label}
          detail={item.detail}
          wide={wide}
          selected={item.value === value}
          onSelect={() => {
            setValue(item.value);
          }}
        />
      ))}
    </div>
  );
}

/** The first question of a window. */
export const Tall: StoryObj = { render: () => <Row items={sources} /> };

/** A second question, which weighs less. */
export const Wide: StoryObj = { render: () => <Row items={ways} wide /> };
