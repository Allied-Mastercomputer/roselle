import type { Meta, StoryObj } from "@storybook/react-vite";
import { Ruler, SheetClear, SheetGrid } from "@allied/ui/desktop/sheet";

const meta: Meta = { title: "Desktop/Ruler", component: Ruler };
export default meta;

/** The rulers of a view, a sheet without a ground, and its grid. */
export const Sheet: StoryObj = {
  render: () => (
    <div className="flex flex-col">
      <Ruler axis="x" length={520} start={40} scale={0.75} from={100} to={260} />
      <div className="flex">
        <Ruler axis="y" length={200} start={20} scale={0.75} from={40} to={120} />
        <div className="relative min-h-pane-min-height flex-1">
          <SheetClear />
          <SheetGrid step={20} />
        </div>
      </div>
    </div>
  ),
};