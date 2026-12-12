import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@allied/ui/tooltip";

const meta: Meta = { title: "Components/Tooltip", component: Tooltip };
export default meta;

export const Open: StoryObj = {
  render: () => (
    <div className="p-card-padding">
      <TooltipProvider>
        <Tooltip defaultOpen>
          <TooltipTrigger asChild>
            <Button variant="outline">Hover</Button>
          </TooltipTrigger>
          <TooltipContent>Saved 2 minutes ago</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  ),
};
