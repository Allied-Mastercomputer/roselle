import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from "@allied/ui/scroll-area";

const meta: Meta = { title: "Components/ScrollArea", component: ScrollArea };
export default meta;

export const Long: StoryObj = {
  render: () => (
    <ScrollArea className="h-48 max-w-sm rounded-card border border-border">
      <div className="flex flex-col gap-2 p-4">
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} className="text-body">
            Chapter {i + 1}
          </p>
        ))}
      </div>
    </ScrollArea>
  ),
};
