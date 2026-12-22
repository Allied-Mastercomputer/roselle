import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label } from "@allied/ui/label";
import { Slider } from "@allied/ui/slider";

const meta: Meta = { title: "Components/Slider", component: Slider };
export default meta;

export const Value: StoryObj = {
  render: () => (
    <div className="flex max-w-field-width flex-col gap-row-gap">
      <Label>Search depth</Label>
      <Slider defaultValue={[40]} max={100} step={10} aria-label="Search depth" />
    </div>
  ),
};

/** Two thumbs pick a range. */
export const Range: StoryObj = {
  render: () => <Slider defaultValue={[25, 75]} max={100} aria-label="Lines" className="max-w-field-width" />,
};
