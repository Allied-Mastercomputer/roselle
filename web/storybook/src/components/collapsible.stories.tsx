import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@allied/ui/collapsible";

const meta: Meta = { title: "Components/Collapsible", component: Collapsible };
export default meta;

export const Open: StoryObj = {
  render: () => (
    <Collapsible defaultOpen className="flex max-w-md flex-col gap-2">
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="self-start">
          Tool output
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="rounded-card border border-border bg-card p-4 font-mono text-code">
        read 3 files, 412 lines
      </CollapsibleContent>
    </Collapsible>
  ),
};

export const Closed: StoryObj = {
  render: () => (
    <Collapsible className="flex max-w-md flex-col gap-2">
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="self-start">
          Tool output
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>hidden</CollapsibleContent>
    </Collapsible>
  ),
};
