import type { Meta, StoryObj } from "@storybook/react-vite";
import { MarginRow, MarginRows } from "@allied/ui/margin-row";

const meta: Meta = { title: "Shared/Data/MarginRow", component: MarginRow };
export default meta;

/** Two lines with what each rests on beside them; the margin of the second waits for a look. */
export const Lines: StoryObj = {
  render: () => (
    <MarginRows>
      <MarginRow margin={<span className="font-mono text-label-12-mono">src/refunds/window.ts</span>}>
        <p className="text-copy-16 text-text-primary">A refund can be asked for until the window closes.</p>
      </MarginRow>
      <MarginRow marked margin="The source of this line has changed since it was checked.">
        <p className="text-copy-16 text-text-primary">The window counts calendar days.</p>
      </MarginRow>
    </MarginRows>
  ),
};
