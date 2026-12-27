import type { Meta, StoryObj } from "@storybook/react-vite";
import { KeyPress } from "@allied/ui/desktop/key-press";

const meta: Meta = { title: "Desktop/KeyPress", component: KeyPress };
export default meta;

function Look({ look }: { readonly look: "caps" | "plate" | "filled" }) {
  return (
    <div className="flex flex-wrap items-center gap-section-gap">
      <KeyPress look={look} keys={["Ctrl", "Shift", "S"]} />
      <KeyPress look={look} keys={["Tab"]} count={3} />
      <KeyPress look={look} text="xin chào" />
      <KeyPress look={look} keys={["Ctrl", "Click"]} />
    </div>
  );
}

/** On one ground, the last key filled. */
export const Filled: StoryObj = { render: () => <Look look="filled" /> };

/** Each key a cap of its own. */
export const Caps: StoryObj = { render: () => <Look look="caps" /> };

/** Quiet words on a plate. */
export const Plate: StoryObj = { render: () => <Look look="plate" /> };

/** The three sizes. */
export const Sizes: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-section-gap">
      <KeyPress size="small" keys={["Ctrl", "S"]} />
      <KeyPress size="medium" keys={["Ctrl", "S"]} />
      <KeyPress size="large" keys={["Ctrl", "S"]} />
    </div>
  ),
};