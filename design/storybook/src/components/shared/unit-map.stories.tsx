import type { Meta, StoryObj } from "@storybook/react-vite";
import { UnitMapLegend, UnitMapRow, type MapUnit } from "@allied/ui/unit-map";

const meta: Meta = { title: "Shared/Data/UnitMapRow", component: UnitMapRow };
export default meta;

const units: readonly MapUnit[] = (["done", "done", "running", "waiting", "ready", "planned"] as const).map((state, index) => ({
  key: index,
  label: `Page ${String(index + 1)}: ${state}`,
  state,
  flagged: index === 1,
}));

/** One stretch of a work with a unit in each state, and what the squares mean. */
export const Units: StoryObj = {
  render: () => (
    <div>
      <ul>
        <UnitMapRow title="Pages 1–6" detail="planned together" units={units} trailing="2 of 6" />
      </ul>
      <UnitMapLegend
        items={[
          { state: "done", label: "written" },
          { state: "running", label: "being written" },
          { state: "waiting", label: "waiting for you" },
          { state: "ready", label: "ready" },
          { state: "planned", label: "planned" },
        ]}
      />
    </div>
  ),
};
