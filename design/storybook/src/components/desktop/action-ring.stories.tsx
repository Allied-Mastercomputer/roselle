import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ActionRing, type RingAction, type RingEdge } from "@allied/ui/desktop/action-ring";
import { CameraIcon, CircleDotIcon, HistoryIcon, HouseIcon, ImagesIcon, ListOrderedIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Desktop/ActionRing", component: ActionRing };
export default meta;

const actions: readonly RingAction[] = [
  { value: "picture", label: "Take a picture", icon: <CameraIcon aria-hidden /> },
  { value: "video", label: "Record video", icon: <CircleDotIcon aria-hidden /> },
  { value: "last", label: "Save last 30 s", icon: <HistoryIcon aria-hidden /> },
  { value: "steps", label: "Record steps", icon: <ListOrderedIcon aria-hidden /> },
  { value: "library", label: "Library", icon: <ImagesIcon aria-hidden /> },
];

function Ring({ edge, start }: { readonly edge?: RingEdge; readonly start?: string }) {
  const [value, setValue] = useState(start);
  return <ActionRing label="Quick actions" actions={actions} centre={{ label: "Open", icon: <HouseIcon aria-hidden /> }} {...(edge && { edge })} value={value} onValueChange={setValue} onSelect={setValue} />;
}

/** Around the pointer, with one of them pointed at. */
export const Default: StoryObj = { render: () => <Ring start="video" /> };

/** On an edge of the screen, where a whole ring has no room. */
export const Half: StoryObj = {
  render: () => (
    <div className="flex items-center justify-between">
      <Ring edge="left" />
      <Ring edge="right" start="picture" />
    </div>
  ),
};
