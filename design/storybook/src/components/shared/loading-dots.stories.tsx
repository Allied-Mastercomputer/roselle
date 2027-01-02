import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoadingDots } from "@allied/ui/loading-dots";

const meta: Meta = { title: "Shared/LoadingDots", component: LoadingDots };
export default meta;

export const InALine: StoryObj = {
  render: () => (
    <p className="flex items-center gap-row-gap text-copy-14 text-text-secondary">
      Reading the sources <LoadingDots label="Reading" />
    </p>
  ),
};

/** The dots grow and shrink in turn. */
export const Bounce: StoryObj = { render: () => <LoadingDots bounce label="Loading" /> };
