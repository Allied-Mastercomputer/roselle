import type { Meta, StoryObj } from "@storybook/react-vite";
import { Settings2Icon, SquareIcon } from "@allied/ui/icons";
import { Badge } from "@allied/ui/badge";
import { Button } from "@allied/ui/button";
import { TitleBar } from "@allied/ui/desktop/title-bar";

const meta: Meta = { title: "Desktop/TitleBar", component: TitleBar };
export default meta;

const nothing = () => undefined;

/** The main window: its mark, its state, a button of its own, minimise and close. */
export const MainWindow: StoryObj = {
  render: () => (
    <div className="max-w-dialog-width rounded-overlay bg-surface-ground shadow-modal">
      <TitleBar
        icon={<SquareIcon />}
        title="Workshop"
        status={<Badge variant="success">Ready</Badge>}
        actions={
          <Button variant="ghost" size="icon" aria-label="Settings" title="Settings">
            <Settings2Icon aria-hidden />
          </Button>
        }
        minimizeLabel="Minimise"
        onMinimize={nothing}
        closeLabel="Close"
        onClose={nothing}
      />
    </div>
  ),
};

/** A window that only closes. */
export const OnlyClose: StoryObj = {
  render: () => (
    <div className="max-w-dialog-width rounded-overlay bg-surface-ground shadow-modal">
      <TitleBar title="Export" closeLabel="Close" onClose={nothing} />
    </div>
  ),
};
