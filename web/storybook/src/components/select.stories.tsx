import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@allied/ui/select";

const meta: Meta = { title: "Components/Select", component: Select };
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
