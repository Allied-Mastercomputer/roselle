import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpIcon, PlusIcon } from "lucide-react";
import { Button } from "@allied/ui/button";

const variants = ["default", "secondary", "outline", "ghost", "accent", "destructive", "warning", "link"] as const;

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: { children: "Apply" },
  argTypes: {
    variant: { control: "inline-radio", options: variants },
    size: { control: "inline-radio", options: ["sm", "default", "lg"] },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Default: Story = {};

/** Every variant side by side. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-row-gap">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

/** The three heights (32, 36, 40) and the icon-only squares. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-row-gap">
      {(["default", "secondary"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-row-gap">
          <Button variant={variant} size="sm">Small</Button>
          <Button variant={variant}>Default</Button>
          <Button variant={variant} size="lg">Large</Button>
          <Button variant={variant}>
            <PlusIcon />
            New file
          </Button>
          <Button variant={variant} size="icon-sm" aria-label="Send">
            <ArrowUpIcon />
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
