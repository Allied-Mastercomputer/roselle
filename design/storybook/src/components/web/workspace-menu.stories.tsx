import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@allied/ui/web/popover";
import { WorkspaceMenu } from "@allied/ui/web/workspace-menu";
import { WorkspaceSwitch } from "@allied/ui/web/workspace-shell";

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

/** Opened from the sidebar's switch, which passes what the popover needs on to its button. */
export const FromTheSwitch: StoryObj = {
  render: () => (
    <div className="w-sidebar-width">
      <Popover>
        <PopoverTrigger asChild>
          <WorkspaceSwitch title="First workspace" detail="3 projects" />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto border-0 bg-transparent p-0 shadow-none">
          <WorkspaceMenu
            searchPlaceholder="Find a workspace"
            groups={[{ label: "Recent", entries: [{ title: "Second workspace", detail: "~/work/second", href: "#" }] }]}
          />
        </PopoverContent>
      </Popover>
    </div>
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
