import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckIcon } from "@allied/ui/icons";
import { ScreenNote } from "@allied/ui/desktop/screen-note";

const meta: Meta = { title: "Desktop/ScreenNote", component: ScreenNote };
export default meta;

/** A size, and what was just done. */
export const Notes: StoryObj = {
  render: () => (
    <div className="flex gap-row-gap">
      <ScreenNote>800 × 470</ScreenNote>
      <ScreenNote tone="success" icon={<CheckIcon />}>
        Copied
      </ScreenNote>
    </div>
  ),
};
