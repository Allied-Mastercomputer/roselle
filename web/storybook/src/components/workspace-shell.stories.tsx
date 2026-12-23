import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleDotIcon, FileTextIcon, LightbulbIcon, MessageSquareIcon, SearchIcon, SettingsIcon } from "lucide-react";
import { Button } from "@allied/ui/button";
import { Composer } from "@allied/ui/composer";
import { Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarSection } from "@allied/ui/sidebar";
import { StatusDot } from "@allied/ui/status";
import { Switch } from "@allied/ui/switch";
import {
  BackLink,
  FlowHeader,
  SettingsRow,
  SidebarPrimary,
  SidebarStatus,
  StartScreen,
  StartScreenMark,
  WorkspaceMenu,
  WorkspaceSwitch,
} from "@allied/ui/workspace-shell";

const meta: Meta = { title: "Workspace/WorkspaceSwitch", component: WorkspaceSwitch, parameters: { layout: "fullscreen" } };
export default meta;

const mark = <CircleDotIcon aria-hidden className="size-icon-lg text-text-primary" />;

/** The sidebar every workspace app opens with: the switch, the main action, its places, and the status card. */
export const WorkspaceSidebar: StoryObj = {
  render: () => (
    <div className="h-sidebar-max">
      <Sidebar>
        <WorkspaceSwitch title="First workspace" detail="12 pages · main" href="#">
          {mark}
        </WorkspaceSwitch>
        <SidebarPrimary label="New chat" href="#">
          <Button variant="secondary" size="icon-sm" aria-label="Note an idea">
            <LightbulbIcon aria-hidden />
          </Button>
          <Button variant="secondary" size="icon-sm" aria-label="Search and commands">
            <SearchIcon aria-hidden />
          </Button>
        </SidebarPrimary>
        <SidebarSection title="This workspace">
          <SidebarItem icon={FileTextIcon} active>
            Overview
          </SidebarItem>
          <SidebarItem icon={MessageSquareIcon} trailing="3">
            Questions
          </SidebarItem>
        </SidebarSection>
        <SidebarFooter>
          <SidebarStatus title="Up to date" detail="Checked 2 minutes ago.">
            <StatusDot status="success" />
          </SidebarStatus>
          <SidebarSection>
            <SidebarItem icon={SettingsIcon}>Settings</SidebarItem>
          </SidebarSection>
        </SidebarFooter>
      </Sidebar>
    </div>
  ),
};

/** A page outside the workspace: the way back at the top of its sidebar, and settings in rows. */
export const SettingsPage: StoryObj = {
  render: () => (
    <div className="flex">
      <Sidebar className="h-auto">
        <SidebarHeader>
          <BackLink label="Back to First workspace" href="#" />
        </SidebarHeader>
        <SidebarSection title="App">
          <SidebarItem active>Appearance</SidebarItem>
          <SidebarItem>Models and keys</SidebarItem>
        </SidebarSection>
      </Sidebar>
      <div className="flex flex-1 flex-col p-card-padding">
        <SettingsRow label="Show tool calls" description="List what was read above each reply.">
          <Switch defaultChecked aria-label="Show tool calls" />
        </SettingsRow>
        <SettingsRow label="Compact rows" description="Fits more on one screen.">
          <Switch aria-label="Compact rows" />
        </SettingsRow>
      </div>
    </div>
  ),
};

/** The empty start of a conversation. */
export const Start: StoryObj = {
  render: () => (
    <StartScreen
      title="What do you want to know?"
      description="Answers say where they come from."
      suggestions={[
        { group: "Overview", text: "What does this workspace hold?", href: "#" },
        { group: "Questions", text: "Which questions are still open?", href: "#" },
      ]}
      status={
        <>
          <StatusDot status="success" />
          12 pages · checked 2 minutes ago
        </>
      }
    >
      <StartScreenMark>{mark}</StartScreenMark>
      <Composer value="" onValueChange={() => undefined} onSubmit={() => undefined} placeholder="Ask anything" sendLabel="Send" stopLabel="Stop" />
    </StartScreen>
  ),
};

/** The header of a full-page flow, on its second step. */
export const Flow: StoryObj = {
  render: () => (
    <FlowHeader
      title="New workspace"
      closeHref="#"
      steps={[
        { label: "Sources", href: "#" },
        { label: "Scan", href: "#", current: true },
        { label: "Review", href: "#" },
      ]}
    >
      {mark}
    </FlowHeader>
  ),
};

/** The list of workspaces the switch opens. */
export const Workspaces: StoryObj = {
  render: () => (
    <div className="p-card-padding">
      <WorkspaceMenu
        searchPlaceholder="Find a workspace"
        groups={[
          { label: "Pinned", entries: [{ title: "First workspace", detail: "~/work/first", current: true }] },
          {
            label: "Recent",
            entries: [
              { title: "Second workspace", detail: "~/work/second", meta: "Yesterday" },
              { title: "Third workspace", detail: "~/lab/third", meta: "Last week" },
            ],
          },
        ]}
      >
        <Button variant="ghost" size="sm">
          All workspaces
        </Button>
      </WorkspaceMenu>
    </div>
  ),
};
