import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@allied/ui/badge";

const meta: Meta = { title: "Components/Badge", component: Badge };
export default meta;

const plain = ["default", "secondary", "outline", "accent"] as const;
const states = ["waiting", "running", "success", "danger", "warning", "info"] as const;

/** Every variant: the plain ones, then the run states. */
export const Variants: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-row-gap">
      <div className="flex flex-wrap gap-row-gap">
        {plain.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </div>
      <div className="flex flex-wrap gap-row-gap">
        {states.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </div>
    </div>
  ),
};

/** The small size, for dense rows. */
export const Small: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-row-gap">
      {states.map((variant) => (
        <Badge key={variant} variant={variant} size="sm">
          {variant}
        </Badge>
      ))}
    </div>
  ),
};
