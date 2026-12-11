import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "@allied/ui/skeleton";

const meta: Meta = { title: "Components/Skeleton", component: Skeleton };
export default meta;

export const Card: StoryObj = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-2">
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  ),
};
