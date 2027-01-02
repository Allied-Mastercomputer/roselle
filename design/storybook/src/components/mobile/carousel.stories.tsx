import type { Meta, StoryObj } from "@storybook/react-vite";
import { Carousel } from "@allied/ui/mobile/carousel";

const meta: Meta = { title: "Mobile/Carousel", component: Carousel };
export default meta;

/** Three pictures that turn by themselves. */
export const Pictures: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="max-w-dialog-narrow">
      <Carousel label="New works" aspectRatio={2}>
        <div className="h-full bg-surface-selected" />
        <div className="h-full bg-surface-active" />
        <div className="h-full bg-surface-sunken" />
      </Carousel>
    </div>
  ),
};
