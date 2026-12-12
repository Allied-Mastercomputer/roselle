import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@allied/ui/badge";

const meta: Meta = { title: "Components/Badge", component: Badge };
export default meta;

const variants = ["default", "secondary", "destructive", "outline", "waiting", "running", "success", "danger", "warning", "info"] as const;

/** Every variant: the plain ones, then the run states. */
export const Variants: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-row-gap">
      {variants.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};
