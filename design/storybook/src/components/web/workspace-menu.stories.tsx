import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { WorkspaceMenu } from "@allied/ui/web/workspace-menu";

const meta: Meta = { title: "Web/Workspace/WorkspaceMenu", component: WorkspaceMenu };
export default meta;

/** Workspaces to find by name or place, opened by a link or by the app's router. */
export const Workspaces: StoryObj = {
  render: () => (
    <WorkspaceMenu
      searchPlaceholder="Find a workspace"
      groups={[
        { label: "Pinned", entries: [{ title: "First workspace", detail: "~/work/first", href: "#", current: true }] },
        {
          label: "Recent",
          entries: [
            { title: "Second workspace", detail: "~/work/second", meta: "Yesterday", onSelect: () => undefined },
            { title: "Third workspace", detail: "~/lab/third", meta: "Last week", onSelect: () => undefined },
          ],
        },
      ]}
    >
      <Button variant="ghost" size="sm" className="justify-start">
        All workspaces
      </Button>
    </WorkspaceMenu>
  ),
};

/** No workspace yet: the actions are what is left. */
export const Empty: StoryObj = {
  render: () => (
    <WorkspaceMenu searchPlaceholder="Find a workspace" emptyLabel="No workspace yet" groups={[]}>
      <Button variant="ghost" size="sm" className="justify-start">
        Open a folder…
      </Button>
    </WorkspaceMenu>
  ),
};
