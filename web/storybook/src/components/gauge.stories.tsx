import type { Meta, StoryObj } from "@storybook/react-vite";
import { Gauge } from "@allied/ui/gauge";

const meta: Meta = { title: "Components/Gauge", component: Gauge };
export default meta;

/** Three sizes; the colour follows the share. */
export const Sizes: StoryObj = {
  render: () => (
    <div className="flex items-center gap-section-gap">
      <Gauge size="sm" value={20} label="Coverage" />
      <Gauge value={55} label="Coverage" showValue />
      <Gauge size="lg" value={86} label="Coverage" showValue />
      <Gauge size="lg" value={100} label="Coverage" showValue />
    </div>
  ),
};

/** A fixed tone. */
export const Accent: StoryObj = {
  render: () => <Gauge size="lg" value={64} tone="accent" label="Pages checked" showValue />,
};
