import type { Meta, StoryObj } from "@storybook/react-vite";
import { KeyboardIcon, MousePointer2Icon, TimerIcon } from "@allied/ui/icons";
import { useState } from "react";
import { Chip, ChipGroup } from "@allied/ui/chip";

const meta: Meta = { title: "Shared/Chip", component: Chip };
export default meta;

/** Each is on or off by itself. */
export const Toggles: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-inline-gap">
      <Chip defaultPressed>
        <KeyboardIcon aria-hidden />
        Keys
      </Chip>
      <Chip>
        <MousePointer2Icon aria-hidden />
        Pointer
      </Chip>
      <Chip disabled>
        <TimerIcon aria-hidden />
        Countdown
      </Chip>
    </div>
  ),
};

function Lengths() {
  const [value, setValue] = useState("30");
  return (
    <ChipGroup
      label="Seconds to keep"
      options={[
        { value: "15", label: "15 s" },
        { value: "30", label: "30 s" },
        { value: "60", label: "60 s" },
      ]}
      value={value}
      onValueChange={setValue}
    />
  );
}

/** One of a few. */
export const Group: StoryObj = { render: () => <Lengths /> };
