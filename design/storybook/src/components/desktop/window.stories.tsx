import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { TitleBar } from "@allied/ui/desktop/title-bar";
import { StagePicture, WindowBar, WindowBody, WindowFrame, WindowNav, WindowPanel, WindowStage } from "@allied/ui/desktop/window";

const meta: Meta = { title: "Desktop/WindowFrame", component: WindowFrame };
export default meta;

/** A window with its title, a bar of controls, its content and what is done with it. */
export const WithBars: StoryObj = {
  render: () => (
    <div className="max-w-page-narrow">
      <WindowFrame label="Join pictures">
        <TitleBar title="Join pictures" closeLabel="Close" onClose={() => undefined} />
        <WindowBar end={<Button variant="secondary">Add</Button>}>
          <span className="text-copy-13 text-text-secondary">2 pictures</span>
        </WindowBar>
        <div className="flex h-pane-min-height">
          <WindowBody>
            <WindowStage>
              <StagePicture>
                <span className="block size-full bg-surface-active" />
              </StagePicture>
            </WindowStage>
            <WindowPanel side="end" label="Layout">
              <span className="text-copy-13 text-text-secondary">Side by side</span>
            </WindowPanel>
          </WindowBody>
        </div>
        <WindowBar
          edge="bottom"
          end={
            <>
              <Button variant="secondary">Save</Button>
              <Button>Copy</Button>
            </>
          }
        />
      </WindowFrame>
    </div>
  ),
};

const places = [
  { value: "keys", label: "Shortcuts" },
  { value: "files", label: "Files" },
  { value: "general", label: "General" },
];

/** A window with places along its side. */
export const WithPlaces: StoryObj = {
  render: () => (
    <div className="max-w-page-narrow">
      <WindowFrame label="Settings">
        <TitleBar title="Settings" closeLabel="Close" onClose={() => undefined} />
        <div className="flex h-pane-min-height">
          <WindowNav label="Settings" items={places} value="keys" onValueChange={() => undefined} />
        </div>
      </WindowFrame>
    </div>
  ),
};
