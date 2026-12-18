import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from "@allied/ui/icon-button";
import { TooltipProvider } from "@allied/ui/tooltip";
import { Search, Settings, Trash2 } from "lucide-react";

const meta: Meta = { title: "Components/IconButton", component: IconButton };
export default meta;

export const Variants: StoryObj = {
  render: () => (
    <TooltipProvider>
      <div className="flex gap-row-gap">
        <IconButton label="Search">
          <Search />
        </IconButton>
        <IconButton label="Settings" variant="outline">
          <Settings />
        </IconButton>
        <IconButton label="Delete" variant="destructive">
          <Trash2 />
        </IconButton>
        <IconButton label="Settings" disabled>
          <Settings />
        </IconButton>
      </div>
    </TooltipProvider>
  ),
};
