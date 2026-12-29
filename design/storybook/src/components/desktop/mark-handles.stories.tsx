import type { Meta, StoryObj } from "@storybook/react-vite";
import { boxHandles, cornerHandles, lineHandles, MarkHandles } from "@allied/ui/desktop/mark-handles";

const meta: Meta = { title: "Desktop/MarkHandles", component: MarkHandles };
export default meta;

const box = { x: 32, y: 32, width: 160, height: 88 };
const words = { x: 240, y: 48, width: 144, height: 40 };

/** A box with eight handles, words with four, and the two ends of a line. */
export const Kinds: StoryObj = {
  render: () => (
    <div className="relative h-pane-min-height bg-surface-sunken">
      <MarkHandles outline={box} handles={boxHandles(box)} onGrab={() => undefined} />
      <MarkHandles outline={words} handles={cornerHandles(words)} onGrab={() => undefined} />
      <MarkHandles handles={lineHandles({ x: 440, y: 112 }, { x: 560, y: 40 })} onGrab={() => undefined} />
    </div>
  ),
};

/** The smaller the mark, the fewer: no middles, then one corner outside; and none while it is moved. */
export const Sizes: StoryObj = {
  render: () => (
    <div className="relative h-pane-min-height bg-surface-sunken">
      {[
        { x: 32, y: 48, width: 120, height: 72 },
        { x: 208, y: 48, width: 96, height: 32 },
        { x: 360, y: 48, width: 40, height: 16 },
      ].map((bounds) => (
        <MarkHandles key={bounds.x} outline={bounds} handles={boxHandles(bounds)} onGrab={() => undefined} />
      ))}
      <MarkHandles moving outline={{ x: 456, y: 48, width: 120, height: 72 }} handles={boxHandles({ x: 456, y: 48, width: 120, height: 72 })} onGrab={() => undefined} />
    </div>
  ),
};
