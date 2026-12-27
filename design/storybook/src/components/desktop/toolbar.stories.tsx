import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRightIcon, CheckIcon, DropletIcon, KeyboardIcon, MicIcon, SquareIcon, TypeIcon, UndoIcon } from "@allied/ui/icons";
import { useState } from "react";
import { Button } from "@allied/ui/button";
import { Toolbar, ToolbarGrip, ToolbarSeparator, ToolbarStatus, ToolButton } from "@allied/ui/desktop/toolbar";

const meta: Meta = { title: "Desktop/Toolbar", component: Toolbar };
export default meta;

const tools = [
  { value: "box", label: "Box", icon: <SquareIcon aria-hidden /> },
  { value: "arrow", label: "Arrow", icon: <ArrowUpRightIcon aria-hidden /> },
  { value: "text", label: "Text", icon: <TypeIcon aria-hidden /> },
  { value: "blur", label: "Blur", icon: <DropletIcon aria-hidden /> },
];

function Tools({ showLabel = false }: { readonly showLabel?: boolean }) {
  const [tool, setTool] = useState("arrow");
  return (
    <Toolbar label="Drawing">
      <ToolbarGrip label="Move the toolbar" />
      {tools.map(({ value, label, icon }) => (
        <ToolButton
          key={value}
          icon={icon}
          label={label}
          showLabel={showLabel}
          pressed={tool === value}
          onClick={() => {
            setTool(value);
          }}
        />
      ))}
      <ToolbarSeparator />
      <ToolButton icon={<UndoIcon aria-hidden />} label="Undo" showLabel={showLabel} disabled />
      <Button size="lg">
        <CheckIcon aria-hidden />
        Done
      </Button>
    </Toolbar>
  );
}

/** Icons alone; each label is a tooltip. */
export const Icons: StoryObj = { render: () => <Tools /> };

/** With the label under each icon. */
export const Labelled: StoryObj = { render: () => <Tools showLabel /> };

/** While something is being recorded. */
export const Recording: StoryObj = {
  render: () => (
    <Toolbar label="Recording">
      <ToolbarStatus live value="00:42" detail="Recording" />
      <ToolbarSeparator />
      <Button variant="danger-solid" size="lg">
        <SquareIcon aria-hidden />
        Stop
      </Button>
    </Toolbar>
  ),
};

/** What a recording takes with it; the icon of one that is off is struck through. */
export const Switches: StoryObj = {
  render: () => (
    <Toolbar label="Recorded with it">
      <ToolButton icon={<MicIcon aria-hidden />} label="Microphone" showLabel pressed />
      <ToolButton icon={<KeyboardIcon aria-hidden />} label="Keys" showLabel pressed={false} off />
    </Toolbar>
  ),
};
/** In one column, beside what is worked on. */
export const Upright: StoryObj = {
  render: () => (
    <Toolbar label="Draw" orientation="vertical">
      <ToolButton icon={<SquareIcon aria-hidden />} label="Box" pressed />
      <ToolButton icon={<ArrowUpRightIcon aria-hidden />} label="Arrow" pressed={false} />
      <ToolButton icon={<TypeIcon aria-hidden />} label="Text" pressed={false} />
      <ToolbarSeparator />
      <ToolButton icon={<UndoIcon aria-hidden />} label="Undo" />
    </Toolbar>
  ),
};
