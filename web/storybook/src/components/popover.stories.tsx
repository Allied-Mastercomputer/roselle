import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@allied/ui/popover";

const meta: Meta = { title: "Components/Popover", component: Popover };
export default meta;

export const Open: StoryObj = {
  render: () => (
    <Popover defaultOpen>
      <PopoverTrigger asChild>
        <Button variant="outline">Details</Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Chapter details" className="flex flex-col gap-inline-gap">
        <p className="text-label">Chapter 12</p>
        <p className="text-caption text-muted-foreground">3 412 characters, drafted today.</p>
      </PopoverContent>
    </Popover>
  ),
};
