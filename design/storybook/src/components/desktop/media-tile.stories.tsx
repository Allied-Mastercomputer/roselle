import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MediaTile } from "@allied/ui/desktop/media-tile";

const meta: Meta = { title: "Desktop/MediaTile", component: MediaTile };
export default meta;

const items = [
  { title: "Button out of its frame", detail: "Today, 14:02", tag: "PNG" },
  { title: "Error on order", detail: "Today, 13:40", tag: "2:24" },
];

function Grid() {
  const [picked, setPicked] = useState("Error on order");
  return (
    <div className="grid max-w-dialog-width grid-cols-2 gap-section-gap">
      {items.map((item) => (
        <MediaTile
          key={item.title}
          {...item}
          media={<span className="block h-placeholder-height bg-surface-active" />}
          selected={picked === item.title}
          onSelect={() => {
            setPicked(item.title);
          }}
        />
      ))}
    </div>
  );
}

/** Two of a grid, one picked. */
export const Picked: StoryObj = { render: () => <Grid /> };
