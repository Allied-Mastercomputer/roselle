import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconButton } from "@allied/ui/icon-button";
import { TooltipProvider } from "@allied/ui/tooltip";
import { SearchIcon, SettingsIcon, TrashIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Shared/IconButton", component: IconButton };
export default meta;

export const Variants: StoryObj = {
  render: () => (
    <TooltipProvider>
      <div className="flex gap-row-gap">
        <IconButton label="SearchIcon">
          <SearchIcon />
        </IconButton>
        <IconButton label="SettingsIcon" variant="outline">
          <SettingsIcon />
        </IconButton>
        <IconButton label="Delete" variant="destructive">
          <TrashIcon />
        </IconButton>
        <IconButton label="SettingsIcon" disabled>
          <SettingsIcon />
        </IconButton>
      </div>
    </TooltipProvider>
  ),
};