import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookOpenIcon, FolderIcon, HomeIcon, MessageSquareIcon, PlusIcon, SearchIcon, SettingsIcon } from "lucide-react";
import { Button } from "@allied/ui/button";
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
          <SidebarItem icon={HomeIcon} active>Home</SidebarItem>
          <SidebarItem icon={SearchIcon} trailing="⌘K">Search</SidebarItem>
          <SidebarItem icon={BookOpenIcon}>Documents</SidebarItem>
          <SidebarItem icon={FolderIcon} trailing="12">Sources</SidebarItem>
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
