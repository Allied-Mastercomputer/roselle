import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pagination } from "@allied/ui/pagination";

const meta: Meta = { title: "Components/Pagination", component: Pagination };
export default meta;

export const BothSides: StoryObj = {
  render: () => (
    <Pagination
      label="Pages of this domain"
      previousLabel="Previous"
      nextLabel="Next"
      previous={{ title: "Refund window", href: "#refund-window" }}
      next={{ title: "Chargebacks", href: "#chargebacks" }}
      className="max-w-chat-width"
    />
  ),
};

/** The first page: no previous side. */
export const First: StoryObj = {
  render: () => (
    <Pagination label="Pages of this domain" previousLabel="Previous" nextLabel="Next" next={{ title: "Settlement", href: "#settlement" }} className="max-w-chat-width" />
  ),
};
