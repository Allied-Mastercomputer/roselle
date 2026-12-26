import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@allied/ui/select";

const meta: Meta = { title: "Shared/Select", component: Select };
export default meta;

const items = (
  <SelectContent>
    <SelectItem value="draft">Draft</SelectItem>
    <SelectItem value="review">In review</SelectItem>
    <SelectItem value="done">Done</SelectItem>
  </SelectContent>
);

export const Closed: StoryObj = {
  render: () => (
    <Select defaultValue="review">
      <SelectTrigger aria-label="State" className="w-menu-width">
        <SelectValue />
      </SelectTrigger>
      {items}
    </Select>
  ),
};

export const Open: StoryObj = {
  render: () => (
    <Select defaultValue="review" defaultOpen>
      <SelectTrigger aria-label="State" className="w-menu-width">
        <SelectValue />
      </SelectTrigger>
      {items}
    </Select>
  ),
};

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      <Select defaultValue="review">
        <SelectTrigger aria-label="State" className="w-menu-width">
          <SelectValue />
        </SelectTrigger>
        {items}
      </Select>
    </div>
  ),
};
