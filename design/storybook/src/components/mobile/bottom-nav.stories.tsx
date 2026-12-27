import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { BottomNav } from "@allied/ui/mobile/bottom-nav";
import {
  HouseIcon,
  HouseSolidIcon,
  InboxIcon,
  InboxSolidIcon,
  MessageSquareIcon,
  MessageSquareSolidIcon,
  SettingsIcon,
  SettingsSolidIcon,
} from "@allied/ui/icons";

const meta: Meta = { title: "Mobile/BottomNav", component: BottomNav };
export default meta;

const items = [
  { value: "home", label: "Home", icon: <HouseIcon aria-hidden />, chosenIcon: <HouseSolidIcon aria-hidden /> },
  { value: "inbox", label: "Inbox", icon: <InboxIcon aria-hidden />, chosenIcon: <InboxSolidIcon aria-hidden />, count: 3 },
  { value: "chat", label: "Chat", icon: <MessageSquareIcon aria-hidden />, chosenIcon: <MessageSquareSolidIcon aria-hidden /> },
  { value: "settings", label: "Settings", icon: <SettingsIcon aria-hidden />, chosenIcon: <SettingsSolidIcon aria-hidden /> },
];

function Demo() {
  const [value, setValue] = useState("home");
  return <BottomNav label="Main" items={items} value={value} onValueChange={setValue} />;
}

/** Four places, one with things waiting. */
export const Places: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <Demo />
    </div>
  ),
};