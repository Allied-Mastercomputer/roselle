import type { Meta, StoryObj } from "@storybook/react-vite";
import { CameraIcon, CameraOffIcon, CircleIcon, FlipHorizontalIcon, PauseIcon, RectangleHorizontalIcon, SquareIcon, XIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";
import { CameraBubble } from "@allied/ui/desktop/camera-bubble";
import { Toolbar, ToolbarSeparator, ToolButton } from "@allied/ui/desktop/toolbar";

const meta: Meta = { title: "Desktop/CameraBubble", component: CameraBubble };
export default meta;

const picture = <span className="block bg-accent-subtle" />;

/** Pointed at, with what can be changed about it. */
export const Tools: StoryObj = {
  render: () => (
    <CameraBubble
      picture={picture}
      tools={
        <Toolbar label="Camera">
          <ToolButton icon={<CircleIcon aria-hidden />} label="Round" pressed />
          <ToolButton icon={<SquareIcon aria-hidden />} label="Square" pressed={false} />
          <ToolButton icon={<RectangleHorizontalIcon aria-hidden />} label="Wide" pressed={false} />
          <ToolbarSeparator />
          <ToolButton icon={<FlipHorizontalIcon aria-hidden />} label="Mirror" />
          <ToolButton icon={<XIcon aria-hidden />} label="Turn off" />
        </Toolbar>
      }
    />
  ),
};

/** The three shapes, small. */
export const Shapes: StoryObj = {
  render: () => (
    <div className="flex items-center gap-section-gap">
      <CameraBubble size="small" picture={picture} />
      <CameraBubble size="small" shape="square" picture={picture} />
      <CameraBubble size="small" shape="wide" picture={picture} />
    </div>
  ),
};

/** While there is no picture, and while the recording is paused. */
export const States: StoryObj = {
  render: () => (
    <div className="flex flex-wrap items-center gap-section-gap">
      <CameraBubble state={{ icon: <CameraIcon aria-hidden />, label: "Starting the camera" }} />
      <CameraBubble
        state={{
          icon: <CameraOffIcon aria-hidden />,
          label: "Another app has the camera",
          tone: "warning",
          action: (
            <Button variant="secondary" size="sm">
              Try again
            </Button>
          ),
        }}
      />
      <CameraBubble picture={picture} state={{ icon: <PauseIcon aria-hidden />, label: "Paused" }} />
    </div>
  ),
};