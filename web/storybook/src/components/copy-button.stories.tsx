import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyButton } from "@allied/ui/copy-button";

const meta: Meta = { title: "Components/CopyButton", component: CopyButton };
export default meta;

/** Beside a value it copies. */
export const BesideAValue: StoryObj = {
  render: () => (
    <span className="flex items-center gap-inline-gap font-mono text-label-13-mono text-text-secondary">
      a41f2c9 <CopyButton text="a41f2c9" label="Copy the commit" copiedLabel="Copied" />
    </span>
  ),
};
