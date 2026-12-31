import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppWindowIcon, LoaderIcon } from "@allied/ui/icons";
import { useState } from "react";
import { Badge } from "@allied/ui/badge";
import { MediaPlaceholder, MediaTile } from "@allied/ui/desktop/media-tile";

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

/** No picture yet, no picture to have, and a state to know about. */
export const States: StoryObj = {
  render: () => (
    <div className="grid max-w-dialog-width grid-cols-3 gap-section-gap">
      <MediaTile title="Files" detail="Loading" media={<MediaPlaceholder icon={<LoaderIcon aria-hidden />} busy />} onSelect={() => undefined} />
      <MediaTile title="Inbox" detail="Minimised" media={<MediaPlaceholder icon={<AppWindowIcon aria-hidden />} />} onSelect={() => undefined} />
      <MediaTile
        title="Slow page"
        tag="0:48"
        badge={
          <Badge size="sm" variant="info">
            Not exported
          </Badge>
        }
        media={<span className="block bg-surface-active" />}
        onSelect={() => undefined}
      />
    </div>
  ),
};

/** Files named after one window: each keeps its end, which is where they differ. */
export const LongNames: StoryObj = {
  render: () => (
    <div className="grid max-w-dialog-width grid-cols-3 gap-section-gap">
      {["14-02-11", "14-05-37", "14-06-20"].map((time) => (
        <MediaTile
          key={time}
          title={`Orders of December, Sample Store 2026-12-31 ${time}`}
          detail="Today"
          media={<span className="block bg-surface-active" />}
          onSelect={() => undefined}
        />
      ))}
    </div>
  ),
};

/** Habits to switch on and off: what is off steps back, and one cannot be used now. */
export const Switches: StoryObj = {
  render: () => (
    <div className="grid max-w-dialog-width grid-cols-3 gap-section-gap">
      <MediaTile title="On" selected media={<span className="block bg-accent-subtle" />} onSelect={() => undefined} />
      <MediaTile title="Off" selected={false} pale media={<span className="block bg-accent-subtle" />} onSelect={() => undefined} />
      <MediaTile title="Not now" disabled media={<span className="block bg-accent-subtle" />} onSelect={() => undefined} />
    </div>
  ),
};
