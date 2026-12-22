import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumbs } from "@allied/ui/breadcrumbs";

const meta: Meta = { title: "Components/Breadcrumbs", component: Breadcrumbs };
export default meta;

export const PagePath: StoryObj = {
  render: () => (
    <Breadcrumbs
      label="Where this page is"
      items={[
        { label: "billing", href: "#project" },
        { label: "Payments", href: "#domain" },
        { label: "Refunds" },
        { label: "Refund window" },
      ]}
    />
  ),
};
