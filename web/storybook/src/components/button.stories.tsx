import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: { children: "Apply" },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "secondary", "outline", "ghost", "destructive", "link"] },
    size: { control: "inline-radio", options: ["default", "sm", "lg"] },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Default: Story = {};

/** Every variant side by side. */
export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-row-gap">
      {(["default", "secondary", "outline", "ghost", "destructive", "link"] as const).map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
