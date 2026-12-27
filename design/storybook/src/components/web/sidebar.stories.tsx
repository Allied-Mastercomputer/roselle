import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookOpenIcon, FolderIcon, HouseIcon, MessageSquareIcon, PlusIcon, SearchIcon, SettingsIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";
import { TooltipProvider } from "@allied/ui/tooltip";
import { Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarSection } from "@allied/ui/web/sidebar";

const meta: Meta = { title: "Web/Workspace/Sidebar", component: Sidebar, parameters: { layout: "fullscreen" } };
export default meta;

/** Navigation on the frame: places, recent chats, settings at the bottom. */
export const Navigation: StoryObj = {
  render: () => (
    <div className="h-sidebar-max bg-surface-sunken">
      <Sidebar>
        <SidebarHeader>
          <span className="size-icon-lg rounded-control bg-text-primary" />
          Workspace
          <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label="New chat">
            <PlusIcon className="size-icon-sm" />
          </Button>
        </SidebarHeader>
        <SidebarSection>
          <SidebarItem icon={HouseIcon} active>Home</SidebarItem>
          <SidebarItem icon={SearchIcon} trailing="⌘K">Search</SidebarItem>
          <SidebarItem icon={BookOpenIcon}>Documents</SidebarItem>
          <SidebarItem icon={FolderIcon} count={12}>Sources</SidebarItem>
        </SidebarSection>
        <SidebarSection title="Recent">
          <SidebarItem icon={MessageSquareIcon}>How the search ranks pages</SidebarItem>
          <SidebarItem icon={MessageSquareIcon}>Draft the release notes</SidebarItem>
          <SidebarItem icon={MessageSquareIcon}>Which modules read the cache</SidebarItem>
        </SidebarSection>
        <SidebarFooter>
          <SidebarSection>
            <SidebarItem icon={SettingsIcon}>Settings</SidebarItem>
          </SidebarSection>
        </SidebarFooter>
      </Sidebar>
    </div>
  ),
};

/** Collapsed to its rail: the icons, the count of what waits, and each name in a tooltip. */
export const Rail: StoryObj = {
  render: () => (
    <TooltipProvider>
      <div className="h-sidebar-max bg-surface-sunken">
        <Sidebar rail>
          <SidebarSection title="Places">
            <SidebarItem icon={HouseIcon}>Home</SidebarItem>
            <SidebarItem icon={BookOpenIcon} active>Documents</SidebarItem>
            <SidebarItem icon={FolderIcon} count={12}>Sources</SidebarItem>
          </SidebarSection>
          <SidebarFooter>
            <SidebarSection>
              <SidebarItem icon={SettingsIcon}>Settings</SidebarItem>
            </SidebarSection>
          </SidebarFooter>
        </Sidebar>
      </div>
    </TooltipProvider>
  ),
};
