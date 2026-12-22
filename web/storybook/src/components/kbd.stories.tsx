import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd } from "@allied/ui/kbd";

const meta: Meta = { title: "Components/Kbd", component: Kbd };
export default meta;

/** Single keys and a combination. */
export const Keys: StoryObj = {
  render: () => (
    <div className="flex items-center gap-section-gap text-copy-14 text-text-secondary">
      <span className="flex items-center gap-inline-gap">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </span>
      <span className="flex items-center gap-inline-gap">
        <Kbd>Ctrl</Kbd>
        <Kbd>Shift</Kbd>
        <Kbd>P</Kbd>
      </span>
      <span className="flex items-center gap-inline-gap">
        Press <Kbd>Esc</Kbd> to close
      </span>
    </div>
  ),
};
