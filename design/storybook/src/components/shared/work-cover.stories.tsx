import type { Meta, StoryObj } from "@storybook/react-vite";
import { WorkCover } from "@allied/ui/work-cover";

const meta: Meta = { title: "Shared/Workspace/WorkCover", component: WorkCover };
export default meta;

/** The cover drawn from a title, beside another that takes three lines. */
export const Covers: StoryObj = {
  render: () => (
    <div className="flex gap-section-gap">
      <WorkCover title="Field notes" />
      <WorkCover title="A longer title of a work" />
    </div>
  ),
};
