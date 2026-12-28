import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRightIcon, CopyIcon, SquareIcon, TypeIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";
import { Around } from "@allied/ui/desktop/around";
import { ScreenNote } from "@allied/ui/desktop/screen-note";
import { SelectionFrame } from "@allied/ui/desktop/selection-frame";
import { Toolbar, ToolButton } from "@allied/ui/desktop/toolbar";

const meta: Meta = { title: "Desktop/Around", component: Around };
export default meta;

function Screen({ x, y, width, height }: { readonly x: number; readonly y: number; readonly width: number; readonly height: number }) {
  const part = { x, y, width, height };
  return (
    <div className="relative min-h-window-page-height overflow-hidden bg-surface-sunken">
      <SelectionFrame {...part} withHandles />
      <Around
        part={part}
        beside={
          <Toolbar label="Draw" orientation="vertical">
            <ToolButton icon={<SquareIcon aria-hidden />} label="Box" keys={["B"]} />
            <ToolButton icon={<ArrowUpRightIcon aria-hidden />} label="Arrow" keys={["A"]} />
            <ToolButton icon={<TypeIcon aria-hidden />} label="Text" keys={["T"]} />
          </Toolbar>
        }
        below={
          <Toolbar label="The picture">
            <Button size="lg">
              <CopyIcon aria-hidden /> Copy
            </Button>
          </Toolbar>
        }
        above={<ScreenNote>{`${width} × ${height}`}</ScreenNote>}
      />
    </div>
  );
}

/** With room on every side. */
export const Room: StoryObj = { render: () => <Screen x={160} y={120} width={360} height={240} /> };

/** In the lower left corner, and small. */
export const Corner: StoryObj = { render: () => <Screen x={0} y={560} width={60} height={60} /> };
