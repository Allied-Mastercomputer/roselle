import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "@allied/ui/skeleton";

const meta: Meta = { title: "Shared/Skeleton", component: Skeleton };
export default meta;

export const Card: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-row-gap">
      <Skeleton className="h-icon-xl w-field-narrow" />
      <Skeleton className="h-icon w-full" />
      <Skeleton className="h-icon w-field-width" />
    </div>
  ),
};

/** A light runs over it. */
export const Shine: StoryObj = { render: () => <Skeleton shine className="h-control-height w-full" /> };
