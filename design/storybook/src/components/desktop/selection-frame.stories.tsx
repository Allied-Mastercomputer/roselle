import type { Meta, StoryObj } from "@storybook/react-vite";
import { SelectionFrame } from "@allied/ui/desktop/selection-frame";

const meta: Meta = { title: "Desktop/SelectionFrame", component: SelectionFrame };
export default meta;

/** An area that can still be resized, with the rest dimmed. */
export const Resizable: StoryObj = {
  render: () => (
    <div className="relative h-pane-min-height overflow-hidden bg-surface-active">
      <SelectionFrame x={48} y={40} width={240} height={112} withHandles shade />
    </div>
  ),
};

/** The frame around a recording. */
export const Live: StoryObj = {
  render: () => (
    <div className="relative h-pane-min-height overflow-hidden bg-surface-active">
      <SelectionFrame x={48} y={40} width={240} height={112} tone="live" />
    </div>
  ),
};
