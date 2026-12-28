import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Hint, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@allied/ui/tooltip";

const meta: Meta = { title: "Shared/Tooltip", component: Tooltip };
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

/** The name of a control that shows only its icon, with its keys. */
export const Keys: StoryObj = {
  render: () => (
    <div className="p-card-padding">
      <Hint name="Undo" keys={["Ctrl", "Z"]} side="bottom" open>
        <Button variant="outline">Pointed at</Button>
      </Hint>
    </div>
  ),
};
