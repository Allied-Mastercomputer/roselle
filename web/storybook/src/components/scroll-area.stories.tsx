import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea } from "@allied/ui/scroll-area";

const meta: Meta = { title: "Components/ScrollArea", component: ScrollArea };
export default meta;

export const Long: StoryObj = {
  render: () => (
    <ScrollArea className="h-menu-max-height max-w-dialog-narrow rounded-card border border-border">
      <div className="flex flex-col gap-row-gap p-panel-padding">
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} className="text-body">
            Chapter {i + 1}
          </p>
        ))}
      </div>
    </ScrollArea>
  ),
};
