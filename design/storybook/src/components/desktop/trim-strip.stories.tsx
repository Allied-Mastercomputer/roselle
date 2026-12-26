import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TrimStrip } from "@allied/ui/desktop/trim-strip";

const meta: Meta = { title: "Desktop/TrimStrip", component: TrimStrip };
export default meta;

function Trim() {
  const [value, setValue] = useState<[number, number]>([20, 110]);
  return (
    <TrimStrip
      media={<div className="h-shell-header bg-surface-active" />}
      max={144}
      value={value}
      startLabel="Start"
      endLabel="End"
      onValueChange={setValue}
    />
  );
}

/** Cut at both ends. */
export const Cut: StoryObj = { render: () => <Trim /> };
