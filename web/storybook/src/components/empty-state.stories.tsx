import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileTextIcon } from "lucide-react";
import { Button } from "@allied/ui/button";
import { EmptyState } from "@allied/ui/empty-state";

const meta: Meta = { title: "Components/EmptyState", component: EmptyState };
export default meta;

export const WithAction: StoryObj = {
  render: () => (
    <EmptyState icon={FileTextIcon} title="No documents yet" hint="Import a folder, or write the first page by hand.">
      <Button variant="secondary" size="sm">Import</Button>
      <Button size="sm">New page</Button>
    </EmptyState>
  ),
};

export const Plain: StoryObj = {
  render: () => <EmptyState title="Nothing waits" hint="Findings show here when a review finds one." />,
};
