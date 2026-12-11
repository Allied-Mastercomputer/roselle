import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { EmptyState } from "@allied/ui/empty-state";

const meta: Meta = { title: "Components/EmptyState", component: EmptyState };
export default meta;

export const WithAction: StoryObj = {
  render: () => (
    <EmptyState title="No chapters yet" hint="Start from the outline, or write the first chapter by hand.">
      <Button size="sm">New chapter</Button>
    </EmptyState>
  ),
};

export const Plain: StoryObj = {
  render: () => <EmptyState title="Nothing waits" hint="Findings show here when a review finds one." />,
};
