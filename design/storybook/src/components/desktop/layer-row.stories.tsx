import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { LayerRow } from "@allied/ui/desktop/layer-row";
import { ArrowUpRightIcon, ImagesIcon, TypeIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Desktop/LayerRow", component: LayerRow };
export default meta;

const things = [
  { name: "Button out of its card", icon: <TypeIcon aria-hidden /> },
  { name: "Arrow", icon: <ArrowUpRightIcon aria-hidden /> },
  { name: "Picture 1", icon: <ImagesIcon aria-hidden /> },
];

function Rows() {
  const [picked, setPicked] = useState(0);
  const [hidden, setHidden] = useState<readonly number[]>([1]);
  const [locked, setLocked] = useState<readonly number[]>([2]);
  const put = (list: readonly number[], one: number, on: boolean) => (on ? [...list, one] : list.filter((other) => other !== one));
  return (
    <div className="w-popover-width">
      {things.map(({ name, icon }, index) => (
        <LayerRow
          key={name}
          icon={icon}
          name={name}
          selected={picked === index}
          shown={!hidden.includes(index)}
          locked={locked.includes(index)}
          shownLabel="Show"
          lockedLabel="Hold fast"
          onSelect={() => { setPicked(index); }}
          onShownChange={(shown) => { setHidden(put(hidden, index, !shown)); }}
          onLockedChange={(on) => { setLocked(put(locked, index, on)); }}
        />
      ))}
    </div>
  );
}

/** Chosen, hidden, and held fast. */
export const Things: StoryObj = { render: () => <Rows /> };
