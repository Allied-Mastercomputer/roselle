import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderGitIcon } from "lucide-react";
import { Badge } from "@allied/ui/badge";
import { Entity, EntityList } from "@allied/ui/entity";

const meta: Meta = { title: "Components/Entity", component: Entity };
export default meta;

const icon = (
  <span className="flex size-control-sm items-center justify-center rounded-control bg-surface-active text-text-secondary">
    <FolderGitIcon aria-hidden className="size-icon" />
  </span>
);

export const Sources: StoryObj = {
  render: () => (
    <EntityList className="max-w-dialog-width">
      <Entity leading={icon} title="billing-service" description="../billing-service · main" trailing={<Badge variant="success">scanned</Badge>} />
      <Entity leading={icon} title="ledger" description="../ledger · trunk" trailing={<Badge variant="waiting">behind 14</Badge>} />
      <Entity loading />
    </EntityList>
  ),
};
