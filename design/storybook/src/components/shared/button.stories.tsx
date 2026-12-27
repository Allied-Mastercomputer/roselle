import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpIcon, PlusIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";

const variants = ["default", "secondary", "outline", "ghost", "accent", "destructive", "danger-solid", "warning", "link"] as const;

const meta: Meta<typeof Button> = {
  title: "Shared/Button",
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

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: Story = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      <div className="flex flex-wrap gap-row-gap">
        <Button>Agree</Button>
        <Button variant="secondary">Say more</Button>
        <Button variant="ghost">Not now</Button>
        <Button variant="destructive">Delete</Button>
      </div>
      <Button variant="secondary" size="sm">Small, beside a row</Button>
    </div>
  ),
};
