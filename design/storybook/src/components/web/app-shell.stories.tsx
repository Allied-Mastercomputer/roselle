import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppShell, ShellHeader, ShellPane } from "@allied/ui/web/app-shell";
import { Sidebar, SidebarItem, SidebarSection } from "@allied/ui/web/sidebar";

const meta: Meta = { title: "Web/Workspace/AppShell", component: AppShell, parameters: { layout: "fullscreen" } };
export default meta;

/** The frame alone: the sidebar on the frame and one floating panel; `ShellAside` adds a side column split by a hairline. */
export const Frame: StoryObj = {
  render: () => (
    <div className="h-sidebar-max">
      <AppShell
        sidebar={
          <Sidebar>
            <SidebarSection title="Navigation">
              <SidebarItem active>First place</SidebarItem>
              <SidebarItem>Second place</SidebarItem>
            </SidebarSection>
          </Sidebar>
        }
      >
        <ShellPane>
          <ShellHeader>Main column</ShellHeader>
          <div className="flex-1 p-card-padding text-copy-14 text-text-secondary">Content</div>
        </ShellPane>
      </AppShell>
    </div>
  ),
};
