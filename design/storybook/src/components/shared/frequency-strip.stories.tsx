import type { Meta, StoryObj } from "@storybook/react-vite";
import { FrequencyStrip } from "@allied/ui/frequency-strip";

const meta: Meta = { title: "Shared/FrequencyStrip", component: FrequencyStrip };
export default meta;

/** One habit over fourteen chapters. */
export const Pattern: StoryObj = {
  render: () => (
    <FrequencyStrip
      label="Hands shake: in 8 of 14 chapters, often in 3"
      parts={["none", "some", "some", "often", "none", "some", "often", "none", "none", "some", "often", "none", "some", "none"]}
    />
  ),
};
